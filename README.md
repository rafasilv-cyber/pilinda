# Presente para Nathália

**Versão de Natal:** árvore com 10 fotos nas bolas, presentes e carta na estrela. Textos em `natal`, no `config/content.php`.
Um presente digital em uma página: envelope, capa, álbum de 10 páginas, filme do casal, contador, galeria, música e surpresa final.

## Rodar no XAMPP (PHP 8.2+)
1. Copie a pasta para `htdocs/`, ligue o Apache e abra `http://localhost/presente-nathalia/`.
2. Composer é opcional (há autoload próprio). Se quiser: `composer dump-autoload`.
3. VirtualHost (recomendado):

        <VirtualHost *:80>
          ServerName nathalia.local
          DocumentRoot "C:/xampp/htdocs/presente-nathalia/public"
          <Directory "C:/xampp/htdocs/presente-nathalia/public">
            AllowOverride All
            Require all granted
          </Directory>
        </VirtualHost>

   Adicione `127.0.0.1 nathalia.local` ao arquivo hosts.

Sem XAMPP: `php -S localhost:8000 -t public`. Não precisa de banco nem de `.env`. As bibliotecas e fontes vêm de CDN, então é preciso internet.

## Personalizar
- **Textos, nomes, títulos e data:** `config/content.php`. A data usa o formato `AAAA-MM-DDThh:mm:ss-03:00`.
- **Fotos:** coloque em `public/assets/images/<categoria>/` (proporção 4:5, cerca de 1000×1250, até 300 KB) e troque o caminho no topo do `content.php`.
- **Música:** ponha o MP3 em `public/assets/audio/` e altere `musica` no `content.php`.

## Estrutura (MVC)
- `app/Controllers`: recebe a rota e chama o modelo e a view.
- `app/Models`: carrega e valida o conteúdo.
- `app/Views`: apresentação, com escape de tudo.
- `app/Core`: renderização. `routes/`: rotas. `bootstrap/`: autoload e erros.
- `public/`: única pasta exposta (CSS, JS em módulos, imagens, áudio).

Tecnologias: PHP, HTML, CSS, JavaScript ES6, GSAP, ScrollTrigger, StPageFlip, Lucide, Google Fonts.

## Testes
`node --test tests/counter.test.js`

**Privacidade:** se publicar na internet, proteja com senha.

## Ajustes de foto
- Para economizar dados no celular, salve também uma cópia com 480 px de largura chamada `nome-480.jpg` (a original com cerca de 1200 px).
- Se o corte esconder um rosto, informe o foco: `$f('momentos/1.jpg', 'Legenda', '50% 20%')`.
