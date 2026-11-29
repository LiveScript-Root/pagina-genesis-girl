# GenesiGirl: actualizar lista de fotos y videos SIN subirlos a Internet.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Galeria = Join-Path $Root 'GALERIA'
$VideoPerfil = Join-Path $Root 'VIDEO PERFIL'
$Config = Join-Path $Root 'config\gallery-data.js'
$Content = Join-Path $Root 'config\content.js'
$ImgExt = @('.jpg','.jpeg','.png','.webp','.avif','.gif')
$VidExt = @('.mp4','.webm')
$media = @()
Get-ChildItem -LiteralPath $Galeria -File | Sort-Object Name | ForEach-Object {
    $ext = $_.Extension.ToLowerInvariant()
    if($ImgExt -contains $ext) {$media += @{ type = 'photo'; src = 'GALERIA/' + $_.Name }}
    elseif($VidExt -contains $ext) {$media += @{ type = 'video'; src = 'GALERIA/' + $_.Name }}
}
$json = ConvertTo-Json -InputObject @($media) -Depth 5
[System.IO.File]::WriteAllText($Config, "/* Galeria generada automaticamente. */`nwindow.GENESIS_GALLERY = " + $json + ";`n", [System.Text.UTF8Encoding]::new($false))
$video = Get-ChildItem -LiteralPath $VideoPerfil -File | Where-Object { $VidExt -contains $_.Extension.ToLowerInvariant() } | Sort-Object Name | Select-Object -First 1
if($video){
    $text = [System.IO.File]::ReadAllText($Content, [System.Text.Encoding]::UTF8)
    $dest = 'VIDEO PERFIL/' + $video.Name
    $literal = ConvertTo-Json -InputObject $dest -Compress
    $text = [regex]::Replace($text, '(?m)heroVideo:\s*[^,]*,', ('heroVideo: ' + $literal + ','))
    [System.IO.File]::WriteAllText($Content,$text,[System.Text.UTF8Encoding]::new($false))
}
Write-Host "Galeria preparada: $($media.Count) archivos" -ForegroundColor Magenta
if($video){Write-Host "Video de perfil conectado: $($video.Name)" -ForegroundColor Green}
else{Write-Host 'Falta agregar el nuevo video a VIDEO PERFIL.' -ForegroundColor Yellow}
Write-Host 'Ahora puedes abrir index.html o enviar el ZIP completo.'
