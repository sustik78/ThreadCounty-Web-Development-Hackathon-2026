import os
import cv2
import numpy as np
from PIL import Image
from typing import Dict, Any, List

def analyze_fabric_image(image_path: str) -> Dict[str, Any]:
    """
    Analyzes a fabric image using image processing to simulate AI analysis.
    Extracts fabric type, weave pattern, thread density, color palette, and detects defects.
    """
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Image not found at {image_path}")

    # Read image using OpenCV (BGR) and PIL
    cv_img = cv2.imread(image_path)
    if cv_img is None:
        raise ValueError("Could not read image with OpenCV")
        
    pil_img = Image.open(image_path)
    
    # 1. Extract Dominant Color Palette (Hex values)
    # Resize image to speed up color extraction
    small_pil = pil_img.resize((50, 50))
    colors = small_pil.getcolors(2500)
    # Sort colors by frequency
    sorted_colors = sorted(colors, key=lambda x: x[0], reverse=True) if colors else []
    
    palette = []
    for count, color in sorted_colors[:5]:
        # Handle RGB or RGBA
        rgb = color[:3] if isinstance(color, tuple) else (128, 128, 128)
        hex_color = '#{:02x}{:02x}{:02x}'.format(rgb[0], rgb[1], rgb[2])
        palette.append(hex_color)
        
    # Pad palette if less than 5 colors
    while len(palette) < 5:
        palette.append("#1e293b")

    # Convert to Grayscale for texture and edge analysis
    gray = cv2.cvtColor(cv_img, cv2.COLOR_BGR2GRAY)
    height, width = gray.shape
    
    # 2. Texture Roughness (Standard Deviation of intensity)
    std_dev = np.std(gray)
    mean_val = np.mean(gray)
    
    # 3. Edge and Gradient Analysis for Weave Detection
    # Calculate gradients
    sobel_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    
    abs_sobel_x = np.absolute(sobel_x)
    abs_sobel_y = np.absolute(sobel_y)
    
    mean_gx = np.mean(abs_sobel_x)
    mean_gy = np.mean(abs_sobel_y)
    
    # Determine weave based on vertical/horizontal edge ratios and roughness
    ratio = mean_gx / (mean_gy + 1e-5)
    
    # Dynamic classification logic based on image characteristics
    if std_dev < 15:
        fabric = "Silk"
        confidence = int(90 + min(9, (15 - std_dev) * 0.5))
        texture = "Ultra-Smooth & Lustrous"
        weave = "Satin Weave"
        quality = "Premium Luxury"
        recommendation = "Suitable for evening wear, high-end linings, and luxury bedding."
    elif ratio > 1.25:
        fabric = "Linen"
        confidence = int(88 + min(11, (ratio - 1.25) * 5))
        texture = "Crisp & Textured"
        weave = "Plain Weave"
        quality = "Standard"
        recommendation = "Excellent for summer shirts, lightweight trousers, and home textiles."
    elif 0.8 <= ratio <= 1.2:
        if std_dev > 35:
            fabric = "Wool"
            confidence = int(91 + min(8, (std_dev - 35) * 0.2))
            texture = "Coarse & Insulating"
            weave = "Twill Weave"
            quality = "Premium"
            recommendation = "Ideal for winter coats, tailored suits, and heavy upholstery."
        else:
            fabric = "Cotton"
            confidence = int(94 + min(5, (1.2 - ratio) * 10))
            texture = "Soft & Breathable"
            weave = "Plain Weave"
            quality = "Premium"
            recommendation = "Suitable for everyday shirts, t-shirts, and casual apparel."
    else:
        # Diagonal gradients bias -> twill
        fabric = "Polyester Blend"
        confidence = int(85 + min(12, abs(1 - ratio) * 3))
        texture = "Smooth & Resilient"
        weave = "Twill Weave"
        quality = "Commercial Grade"
        recommendation = "Best for activewear, outerwear, and durable linings."

    # 4. Thread Count Simulation based on edge counts
    # Map edge magnitude to a standard thread count (e.g. 100 to 600 TPI)
    total_edges = (mean_gx + mean_gy) / 2
    thread_count = int(120 + min(480, total_edges * 12))
    
    # 5. Defect Detection (using Grid-based Anomaly detection)
    # Split the grayscale image into a 6x6 grid. Compute mean and standard deviation of each cell.
    # Cells that deviate substantially are flags.
    grid_rows, grid_cols = 6, 6
    cell_h, cell_w = height // grid_rows, width // grid_cols
    
    cell_means = []
    cell_stds = []
    
    for r in range(grid_rows):
        row_means = []
        row_stds = []
        for c in range(grid_cols):
            cell = gray[r*cell_h : (r+1)*cell_h, c*cell_w : (c+1)*cell_w]
            row_means.append(np.mean(cell))
            row_stds.append(np.std(cell))
        cell_means.append(row_means)
        cell_stds.append(row_stds)
        
    cell_means = np.array(cell_means)
    cell_stds = np.array(cell_stds)
    
    overall_mean = np.mean(cell_means)
    overall_std = np.std(cell_means)
    
    defects = []
    
    # Find outlier cells (deviation > 2.2 std from the overall grid mean)
    for r in range(grid_rows):
        for c in range(grid_cols):
            diff = abs(cell_means[r, c] - overall_mean)
            if diff > max(15.0, 2.2 * overall_std):
                # We have a defect cell! Map coordinates to percentages for frontend scaling
                x_pct = round((c / grid_cols) * 100, 1)
                y_pct = round((r / grid_rows) * 100, 1)
                w_pct = round((1 / grid_cols) * 100, 1)
                h_pct = round((1 / grid_rows) * 100, 1)
                
                defect_type = "Stain/Discoloration" if cell_means[r, c] < overall_mean else "Weave Imperfection/Snag"
                severity = "Minor" if diff < 3.0 * overall_std else "Critical"
                
                defects.append({
                    "id": f"def-{r}-{c}",
                    "type": defect_type,
                    "x": x_pct,
                    "y": y_pct,
                    "width": w_pct,
                    "height": h_pct,
                    "severity": severity,
                    "description": f"{severity} {defect_type.lower()} detected in section [{r+1}, {c+1}]"
                })
                
    # Cap defects count for standard visuals
    if len(defects) > 3:
        defects = defects[:3]

    # Calculate Quality Score based on defects and thread count
    defect_penalty = len(defects) * 15
    quality_score = max(40.0, min(100.0, 100.0 - defect_penalty + (thread_count / 15)))
    quality_score = round(quality_score, 1)

    return {
        "fabric": fabric,
        "confidence": confidence,
        "texture": texture,
        "weave": weave,
        "quality": quality,
        "defects": defects if defects else [],
        "recommendation": recommendation,
        "color_palette": palette,
        "thread_count": thread_count,
        "quality_score": quality_score,
        "summary": f"Automated scan of the uploaded {fabric.lower()} specimen identifies a {weave.lower()} pattern with a thread density of approximately {thread_count} threads per inch. {f'Surface defect scanning identified {len(defects)} anomalies.' if defects else 'No structural defects or color anomalies were detected on the sample surface.'}"
    }
