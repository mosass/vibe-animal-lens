#!/usr/bin/env python3
"""
Animal Faces Embedding Extractor

This script downloads the Kaggle AFHQ dataset and extracts face embeddings
using a pre-trained model. The embeddings are saved as JSON for use in the
AnimalLens PWA.

Requirements:
    pip install kaggle tensorflow numpy pillow

Setup:
    1. Create a Kaggle API token at https://www.kaggle.com/settings
    2. Place kaggle.json in ~/.kaggle/
    3. Run: python extract_embeddings.py

Usage:
    python extract_embeddings.py
"""

import os
import json
import numpy as np
from pathlib import Path
import zipfile
import shutil

# Check if required packages are available
try:
    import tensorflow as tf
    from PIL import Image
except ImportError:
    print("Installing required packages...")
    os.system("pip install tensorflow pillow kaggle")
    import tensorflow as tf
    from PIL import Image


def download_dataset():
    """Download AFHQ dataset from Kaggle"""
    print("📥 Downloading Animal Faces dataset from Kaggle...")
    
    # Create data directory
    data_dir = Path("./afhq_data")
    data_dir.mkdir(exist_ok=True)
    
    # Download using kaggle CLI
    os.system(f"kaggle datasets download -d andrewmvd/animal-faces -p {data_dir}")
    
    # Extract
    zip_path = data_dir / "animal-faces.zip"
    if zip_path.exists():
        print("📦 Extracting dataset...")
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(data_dir)
        print("✅ Dataset extracted!")
    
    return data_dir


def load_mobilenet_feature_extractor():
    """Load MobileNetV2 as feature extractor"""
    print("🧠 Loading MobileNetV2 feature extractor...")
    
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet',
        pooling='avg'
    )
    
    # Create feature extraction model
    model = tf.keras.Model(
        inputs=base_model.input,
        outputs=base_model.output
    )
    
    print("✅ Model loaded!")
    return model


def preprocess_image(image_path, target_size=(224, 224)):
    """Load and preprocess image for MobileNetV2"""
    img = Image.open(image_path).convert('RGB')
    img = img.resize(target_size, Image.LANCZOS)
    img_array = np.array(img, dtype=np.float32)
    img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)
    return img_array


def extract_embeddings(model, image_paths, batch_size=32):
    """Extract embeddings for a list of images"""
    embeddings = []
    
    for i in range(0, len(image_paths), batch_size):
        batch_paths = image_paths[i:i+batch_size]
        batch_images = []
        
        for path in batch_paths:
            try:
                img = preprocess_image(path)
                batch_images.append(img)
            except Exception as e:
                print(f"⚠️ Error processing {path}: {e}")
                continue
        
        if batch_images:
            batch_array = np.stack(batch_images)
            batch_embeddings = model.predict(batch_array, verbose=0)
            embeddings.extend(batch_embeddings.tolist())
        
        print(f"  Processed {min(i+batch_size, len(image_paths))}/{len(image_paths)} images")
    
    return embeddings


def select_representative_embeddings(embeddings, image_paths, n_samples=50):
    """Select diverse representative embeddings using k-means-like selection"""
    if len(embeddings) <= n_samples:
        return embeddings, image_paths
    
    embeddings_array = np.array(embeddings)
    
    # Start with random seed
    selected_indices = [np.random.randint(len(embeddings))]
    
    # Greedy farthest point sampling for diversity
    for _ in range(n_samples - 1):
        selected_embeddings = embeddings_array[selected_indices]
        
        # Calculate distance to nearest selected point for each candidate
        min_distances = []
        for i, emb in enumerate(embeddings_array):
            if i in selected_indices:
                min_distances.append(-1)
            else:
                distances = np.linalg.norm(selected_embeddings - emb, axis=1)
                min_distances.append(np.min(distances))
        
        # Select the point farthest from all selected points
        next_idx = np.argmax(min_distances)
        selected_indices.append(next_idx)
    
    selected_embeddings = [embeddings[i] for i in selected_indices]
    selected_paths = [image_paths[i] for i in selected_indices]
    
    return selected_embeddings, selected_paths


def process_category(model, category_dir, category_name, n_samples=50):
    """Process all images in a category and return representative embeddings"""
    print(f"\n🔍 Processing {category_name}...")
    
    # Find all images
    image_extensions = {'.jpg', '.jpeg', '.png', '.webp'}
    image_paths = []
    
    for root, dirs, files in os.walk(category_dir):
        for file in files:
            if Path(file).suffix.lower() in image_extensions:
                image_paths.append(os.path.join(root, file))
    
    print(f"  Found {len(image_paths)} images")
    
    if not image_paths:
        return [], []
    
    # Extract embeddings
    embeddings = extract_embeddings(model, image_paths)
    
    # Select representative samples
    selected_embeddings, selected_paths = select_representative_embeddings(
        embeddings, image_paths, n_samples
    )
    
    print(f"  Selected {len(selected_embeddings)} representative embeddings")
    
    return selected_embeddings, selected_paths


def copy_sample_images(selected_paths, category_name, output_dir):
    """Copy selected images to output directory"""
    category_output = output_dir / category_name
    category_output.mkdir(parents=True, exist_ok=True)
    
    new_paths = []
    for i, path in enumerate(selected_paths):
        ext = Path(path).suffix
        new_name = f"{category_name}_{i:03d}{ext}"
        new_path = category_output / new_name
        shutil.copy2(path, new_path)
        new_paths.append(str(new_path.relative_to(output_dir)))
    
    return new_paths


def main():
    # Configuration
    N_SAMPLES_PER_CATEGORY = 30  # Number of representative samples per category
    OUTPUT_DIR = Path("./output_embeddings")
    OUTPUT_DIR.mkdir(exist_ok=True)
    
    # Download dataset
    data_dir = download_dataset()
    
    # Find the actual data directory (might be nested)
    afhq_dir = None
    for root, dirs, files in os.walk(data_dir):
        if 'cat' in dirs or 'dog' in dirs or 'wild' in dirs:
            afhq_dir = Path(root)
            break
        # Also check for train folder which is common structure
        if 'train' in dirs:
            train_dir = Path(root) / 'train'
            if (train_dir / 'cat').exists():
                afhq_dir = train_dir
                break
    
    if not afhq_dir:
        print("❌ Could not find AFHQ data structure. Please check the downloaded files.")
        return
    
    print(f"📂 Found data at: {afhq_dir}")
    
    # Load model
    model = load_mobilenet_feature_extractor()
    
    # Process each category
    categories = {
        'cat': ['cat'],
        'dog': ['dog'],
        'wildlife': ['wild', 'wildlife']
    }
    
    all_embeddings = {}
    
    for category_name, possible_dirs in categories.items():
        category_dir = None
        for dir_name in possible_dirs:
            potential_dir = afhq_dir / dir_name
            if potential_dir.exists():
                category_dir = potential_dir
                break
        
        if category_dir:
            embeddings, selected_paths = process_category(
                model, category_dir, category_name, N_SAMPLES_PER_CATEGORY
            )
            
            if embeddings:
                # Copy sample images
                image_paths = copy_sample_images(selected_paths, category_name, OUTPUT_DIR)
                
                all_embeddings[category_name] = {
                    'embeddings': embeddings,
                    'images': image_paths,
                    'count': len(embeddings)
                }
        else:
            print(f"⚠️ Category directory not found for {category_name}")
    
    # Save embeddings to JSON
    output_file = OUTPUT_DIR / "animal_embeddings.json"
    with open(output_file, 'w') as f:
        json.dump(all_embeddings, f)
    
    print(f"\n✅ Done! Embeddings saved to {output_file}")
    print(f"   Sample images saved to {OUTPUT_DIR}")
    
    # Print summary
    total_embeddings = sum(cat['count'] for cat in all_embeddings.values())
    print(f"\n📊 Summary:")
    print(f"   Total embeddings: {total_embeddings}")
    for cat_name, cat_data in all_embeddings.items():
        print(f"   - {cat_name}: {cat_data['count']} embeddings")


if __name__ == "__main__":
    main()
