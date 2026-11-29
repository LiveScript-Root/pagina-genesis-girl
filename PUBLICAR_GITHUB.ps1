#requires -Version 5.1
<#
  GenesiGirl V1 - Publicación de repositorio privado en GitHub.
  Crea un repositorio nuevo SOLO en LiveScript-Root y sube únicamente
  los 17 archivos publicables de la entrega, sin incluir otros medios.
  No configura GitHub Pages ni publica una web de comercio.
  Lee INSTRUCCIONES_GITHUB.txt antes de ejecutar.
#>
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Repo = 'LiveScript-Root/pagina-genesis-girl'
$ExpectedAccount = 'LiveScript-Root'

function Run-Checked([string]$Command, [string[]]$Args) {
    & $Command @Args
    if ($LASTEXITCODE -ne 0) { throw "Falló: $Command $($Args -join ' ')" }
}

try {
    Write-Host "`nGenesiGirl - Subida segura a GitHub" -ForegroundColor Magenta
    foreach ($exe in @('git', 'gh')) {
        if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) {
            throw "No se encontró $exe. Instala Git para Windows y GitHub CLI (gh) antes de continuar. Consulta INSTRUCCIONES_GITHUB.txt."
        }
    }
    # Las credenciales se gestionan en el navegador por GitHub CLI; el script no pide tokens.
    & gh auth status -h github.com *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-Host 'Se abrirá el inicio de sesión seguro de GitHub...' -ForegroundColor Yellow
        Run-Checked 'gh' @('auth','login','--hostname','github.com','--git-protocol','https','--web')
    }
    $currentUser = (& gh api user --jq '.login') -join ''
    if ($LASTEXITCODE -ne 0 -or $currentUser.Trim() -cne $ExpectedAccount) {
        throw "La sesión actual no es $ExpectedAccount. Cuenta detectada: $currentUser. No se harán cambios."
    }
    $currentId = (& gh api user --jq '.id') -join ''
    if ($LASTEXITCODE -ne 0 -or $currentId.Trim() -notmatch '^\d+$') { throw 'No fue posible obtener la identidad de GitHub.' }
    # No tocar un repositorio ya existente. Si existe, se detiene antes de modificar el proyecto.
    & gh repo view $Repo --json name --jq '.name' *> $null
    if ($LASTEXITCODE -eq 0) { throw "El repositorio $Repo ya existe. Para protegerlo, este script no lo modifica." }
    if (Test-Path (Join-Path $Root '.git')) { throw 'Ya existe una carpeta .git aquí; no se sobrescribirá.' }

    $Approved = @(
        'index.html', 'css/styles.css', 'js/main.js', 'config/content.js',
        'assets/icons/favicon.svg',
        'assets/images/portada-demo.svg',
        'assets/images/galeria-demo-1.svg',
        'assets/images/galeria-demo-2.svg',
        'assets/images/galeria-demo-3.svg',
        'assets/images/video-demo-poster.svg',
        'assets/videos/video-demo.mp4',
        '_headers', 'robots.txt', 'README.md', '.gitignore',
        'PUBLICAR_GITHUB.ps1', 'INSTRUCCIONES_GITHUB.txt'
    )
    foreach ($file in $Approved) {
        if (-not (Test-Path -LiteralPath (Join-Path $Root $file) -PathType Leaf)) {
            throw "Falta archivo obligatorio: $file"
        }
    }
    Push-Location $Root
    try {
        Run-Checked 'git' @('init','-b','main')
        Run-Checked 'git' (@('add','--') + $Approved)
        Run-Checked 'git' @('diff','--cached','--check')
        Write-Host 'Archivos autorizados para subir:' -ForegroundColor Cyan
        Run-Checked 'git' @('diff','--cached','--name-only')
        $mail = "$($currentId.Trim())+$ExpectedAccount@users.noreply.github.com"
        Run-Checked 'git' @('-c',"user.name=$ExpectedAccount",'-c',"user.email=$mail",'commit','-m','Versión inicial segura de GenesiGirl V1')
        # GitHub CLI solicita autenticación de forma oficial y publica como PRIVADO.
        Run-Checked 'gh' @('repo','create',$Repo,'--private','--source','.','--remote','origin','--push')
        Write-Host "`nRepositorio privado creado: https://github.com/$Repo" -ForegroundColor Green
        Write-Host 'Esta operación NO publica un sitio web. El enlace es solo del repositorio.' -ForegroundColor Yellow
    } finally { Pop-Location }
} catch {
    Write-Host "`nNo se completó la publicación: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
