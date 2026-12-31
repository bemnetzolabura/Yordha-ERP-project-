Add-Type -AssemblyName System.Drawing
$src = 'C:\Users\14153\Desktop\erp\yordahe\public\brand\logo.png'
$out = 'C:\Users\14153\Desktop\erp\yordahe\public\brand'
$img = [System.Drawing.Image]::FromFile($src)
foreach ($s in @(192, 512, 180)) {
  $bmp = New-Object System.Drawing.Bitmap $s, $s
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.DrawImage($img, 0, 0, $s, $s)
  $name = if ($s -eq 180) { 'apple-touch-icon.png' } else { "icon-$s.png" }
  $bmp.Save("$out\$name", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
$img.Dispose()
Get-ChildItem $out | Select-Object Name, Length
