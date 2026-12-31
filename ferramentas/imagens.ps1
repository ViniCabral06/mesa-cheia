# Gera os icones e a imagem do convite em public/, tirando fotos de imagens.html com o Edge.
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas\imagens.ps1
# (sem acentos aqui: o PowerShell 5.1 le arquivo sem BOM como ANSI)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$pagina = ([Uri](Join-Path $PSScriptRoot 'imagens.html')).AbsoluteUri
$saida = Join-Path (Split-Path $PSScriptRoot) 'public'
$perfil = Join-Path ([IO.Path]::GetTempPath()) "mesa-cheia-edge-$PID"

function Save-Foto($nome, $q, $largura, $altura) {
  $arquivo = Join-Path $saida $nome
  if (Test-Path $arquivo) { Remove-Item $arquivo }
  $opcoes = @('--headless', "--user-data-dir=`"$perfil`"", '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--virtual-time-budget=5000', "--window-size=$largura,$altura",
    "--screenshot=`"$arquivo`"", "$($pagina)?q=$q")
  Start-Process -FilePath $edge -ArgumentList $opcoes -Wait
  if (-not (Test-Path $arquivo)) { throw "O Edge nao gerou $nome" }
  Write-Output "$nome ($((Get-Item $arquivo).Length) bytes)"
}

# o Edge nao abre janela tao estreita quanto 192 ou 180: os menores saem da foto de 512, reduzida
function Save-Menor($nome, $lado) {
  $grande = [Drawing.Image]::FromFile((Join-Path $saida 'icone-512.png'))
  $menor = New-Object Drawing.Bitmap $lado, $lado, ([Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $tela = [Drawing.Graphics]::FromImage($menor)
  $tela.InterpolationMode = 'HighQualityBicubic'
  $tela.PixelOffsetMode = 'HighQuality'
  $bordas = New-Object Drawing.Imaging.ImageAttributes
  $bordas.SetWrapMode('TileFlipXY') # sem isto a reducao escurece a borda, misturando com o vazio
  $tela.DrawImage($grande, (New-Object Drawing.Rectangle 0, 0, $lado, $lado), 0, 0, $grande.Width, $grande.Height, 'Pixel', $bordas)
  $menor.Save((Join-Path $saida $nome), [Drawing.Imaging.ImageFormat]::Png)
  $bordas.Dispose(); $tela.Dispose(); $menor.Dispose(); $grande.Dispose()
  Write-Output "$nome ($((Get-Item (Join-Path $saida $nome)).Length) bytes)"
}

try {
  Save-Foto 'convite.png' 'convite' 1200 630
  Save-Foto 'icone-512.png' 'icone' 512 512
  Save-Menor 'icone-192.png' 192
  Save-Menor 'icone-180.png' 180
} finally {
  Start-Sleep -Seconds 1
  Remove-Item $perfil -Recurse -Force -ErrorAction SilentlyContinue
}
