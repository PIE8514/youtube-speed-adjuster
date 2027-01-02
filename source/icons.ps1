# SPDX-License-Identifier: GPL-3.0-only
# Run on Windows with PowerShell. No downloads or external artwork required.
Add-Type -AssemblyName System.Drawing
foreach ($size in 16,32,48,128) {
    $image = [Drawing.Bitmap]::new($size,$size)
    $g = [Drawing.Graphics]::FromImage($image)
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.ScaleTransform($size/128.0,$size/128.0)
    $paint = [Drawing.Drawing2D.LinearGradientBrush]::new(
        [Drawing.Point]::new(12,6),[Drawing.Point]::new(106,118),
        [Drawing.Color]::FromArgb(24,183,249),[Drawing.Color]::FromArgb(0,87,205))
    $g.FillEllipse($paint,2,2,124,124)
    foreach ($x in 29,63) {
        $points = foreach ($pair in @(@(0,35),@(18,35),@(40,64),@(18,93),@(0,93),@(22,64))) {
            [Drawing.Point]::new(($x+$pair[0]),$pair[1])
        }
        $g.FillPolygon([Drawing.Brushes]::White,[Drawing.Point[]]$points)
    }
    $image.Save((Join-Path $PSScriptRoot "$size.png"),[Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $paint.Dispose()
    $image.Dispose()
}

