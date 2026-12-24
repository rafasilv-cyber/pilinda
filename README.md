# Presente para Nathália

**Versão de Natal:** árvore com 10 fotos nas bolas, presentes e carta na estrela. Textos em `natal`, no `config/content.php`.
Um presente digital em uma página: envelope, árvore, capa, álbum de 10 páginas, filme do casal, contador, galeria, música e surpresa final.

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

Sem XAMPP: `php -S localhost:8000 -t public`. Não precisa de banco, de `.env` nem de internet: bibliotecas e fontes estão no projeto.

**Animações paradas?** O site respeita a opção de movimento reduzido do sistema. No Windows: Configurações → Acessibilidade (ou Facilidade de Acesso → Vídeo) → ligar os efeitos de animação.

## Personalizar
- **Textos, nomes, títulos e data:** `config/content.php`. A data usa o formato `AAAA-MM-DDThh:mm:ss-03:00`.
- **Fotos:** coloque em `public/assets/images/<categoria>/` e troque o caminho no topo do `content.php`.
- **Música:** ponha o MP3 em `public/assets/audio/` e altere `musica` no `content.php`.

### Versões leves das fotos
Cada foto tem três cópias geradas: `-480.webp` (celular), `-1080.webp` (tela grande) e `-blur.webp` (fundo). Depois de trocar ou adicionar uma foto, gere de novo:

    npm i --no-save sharp
    node tools/arte.mjs fotos

Se trocar uma foto mantendo o mesmo nome, rode o comando ou apague as três cópias; senão a antiga continua aparecendo. Sem as cópias, o site usa a original.
Se o corte esconder um rosto, informe o foco: `$f('momentos/1.jpg', 'Legenda', '50% 20%')`.

## Estrutura (MVC)
- `app/Controllers`: recebe a rota e chama o modelo e a view.
- `app/Models`: carrega e valida o conteúdo.
- `app/Views`: apresentação, com escape de tudo. `partials/` tem um arquivo por capítulo.
- `app/Core`: renderização. `routes/`: rotas. `bootstrap/`: autoload e erros.
- `public/`: única pasta exposta.
  - `css/`: `base` (cores, tipografia, movimento), `components` e uma folha por capítulo.
  - `js/`: `audio/` (gerenciador e player), `effects/` (neve, texto, inclinação), `transitions/` (véu, diálogos), `interactions/` (árvore, álbum, galeria, contador, capítulos) e `animations/` (abertura, rolagem, filme, surpresa).
  - `audio/sfx/`: efeitos sonoros. `images/arte/`: árvore e texturas. `vendor/` e `fonts/`: bibliotecas e fontes.
- `tools/`: scripts que geram a arte e os sons. Não rodam no site.

## Som
Os efeitos são originais, sintetizados por `node tools/sons.mjs`. Para usar um som, escreva `data-sfx="nome"` no botão ou chame `audio.play('nome')`; os nomes estão em `js/audio/manager.js`. Volumes e a opção de efeitos ficam salvos no navegador.

Tecnologias: PHP, HTML, CSS, JavaScript ES6, GSAP, ScrollTrigger, StPageFlip, Web Audio API.

## Testes
`node --test tests/counter.test.js`

**Privacidade:** se publicar na internet, proteja com senha.
