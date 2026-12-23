# outreachOS — landing

Статический лендинг для **outreachOS** (`https://outreachos.pro`). Вход в приложение — `https://app.outreachos.pro`.

Полностью статический: HTML-страницы + ассеты. **Сборки нет.** Push в `main` сам выкладывает сайт на прод примерно за минуту.

- `/` — лендинг закрытой беты: примеры поиска, лимит отправок и форма заявки. Документов и цен на странице нет: так решили на время беты.
- `/vozmozhnosti/` — что умеет сервис: возможности, лимиты, чего пока нет, ответы на вопросы. Нужна тем, кто хочет подробностей, и поиску. Меняется лимит или функция в кабинете — поправь её здесь и в `llms.txt`.
- `/platform/` — прежняя главная (кейсы, тарифы, три языка). Она открыта по прямой ссылке и закрыта от поиска. Старые ссылки `/#pricing`, `/#cases`, `/#modules`, `/?lang=en` и `/?lang=es` новая главная сама пересылает сюда. На `/#pricing` ссылается оферта, поэтому эту пересылку не убирай.

Как вернуть прежнюю главную: скопировать `platform/index.html` в `index.html`, заменить в нём `https://outreachos.pro/platform/` на `https://outreachos.pro/`, ссылку логотипа `/platform/` на `/` и убрать строку `<meta name="robots" content="noindex, follow" />`.

## Структура

```
index.html            # лендинг беты: вся страница (HTML + CSS + JS инлайн)
vozmozhnosti/index.html # страница «Что умеет OutreachOS»: только тексты и разметка
page.css, page.js     # общий вид и скрипт внутренних страниц: новую страницу начинай с них
kabinet-lidy*.webp    # снимок раздела «Лиды» с выдуманными компаниями (широкий и для телефона)
platform/index.html   # прежняя главная, тоже одним файлом
i18n.js               # переключение языка прежней главной
translations.generated.js # переводы прежней главной
fonts/                # self-hosted шрифты (Alumni Sans, Inter и JetBrains Mono — бета; Fixel Display, Spectral — прежняя главная)
hero-d1-768.webp      # рендер-схема (мобайл, srcset 768w)
hero-d1-1200.webp     # рендер-схема (дефолт / OG-превью, srcset 1200w)
hero-d1-1600.webp     # рендер-схема (десктоп-ретина, srcset 1600w)
outreachos-logo.webp  # лого в навбаре (WebP)
icon-tg.png           # иконка Telegram
icon-wa.png           # иконка WhatsApp
llms.txt              # сводка сайта для AI-агентов/LLM (стандарт llmstxt.org)
robots.txt            # директивы для краулеров (+ ссылка на sitemap)
sitemap.xml           # карта сайта: главная и /vozmozhnosti/. После правки страницы меняй lastmod
c407c08191093a58c1d29eb5a5244fa0.txt # открытый ключ IndexNow, не удалять (см. «После публикации»)
yandex_55089128c9c1b580.html # подтверждение прав в Яндекс Вебмастере, не удалять
google15853a5a901275b8.html  # подтверждение прав в Google Search Console, не удалять
BingSiteAuth.xml      # подтверждение прав в Bing Webmaster Tools, не удалять
og-beta.jpg           # OG-превью беты 1200×630 (JPEG — рендерится в Telegram, в отличие от WebP)
og-cover.jpg          # OG-превью прежней главной, 1200×630
favicon.ico           # фавикон (16/32/48)
favicon.svg           # фавикон (SVG)
apple-touch-icon.png  # иконка для iOS (180×180)
site.webmanifest      # PWA-манифест
404.html              # страница 404 (noindex). Работает, когда в Timeweb Cloud Apps выключен «SPA Fallback»
```

## Локальный просмотр

```bash
npx http-server . -p 4321 -c-1
# открыть http://localhost:4321
```

(Любой статический сервер подойдёт — `python -m http.server`, и т.п.)

## Деплой на Timeweb (VPS + nginx)

```bash
# на сервере
sudo mkdir -p /var/www/outreachos-landing
# залить файлы (с локальной машины):
rsync -avz --delete ./ user@SERVER_IP:/var/www/outreachos-landing/
```

nginx:

```nginx
server {
    listen 80;
    server_name outreachos.pro www.outreachos.pro;
    root /var/www/outreachos-landing;
    index index.html;

    # кэш ассетов (шрифты/картинки не меняются)
    location ~* \.(woff2|webp|png|svg|ico)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    error_page 404 /404.html;
    location / { try_files $uri $uri/ =404; }
}
```

HTTPS:

```bash
sudo certbot --nginx -d outreachos.pro -d www.outreachos.pro
```

## После публикации

Сообщи поисковикам, какие страницы изменились (протокол IndexNow, Яндекс передаёт адреса и Bing). Ответ `200` или `202` — принято.

```bash
curl -s -w '\n%{http_code}\n' -X POST https://yandex.com/indexnow -H 'Content-Type: application/json' -d '{"host":"outreachos.pro","key":"c407c08191093a58c1d29eb5a5244fa0","urlList":["https://outreachos.pro/","https://outreachos.pro/vozmozhnosti/"]}'
```

## Деплой на статик-хостинг (альтернатива)

Любой хост статики (Timeweb Apps, Cloudflare Pages, Netlify): **build command — пусто, output dir — корень репо (`.`)**. Сборки нет.

## DNS

- `outreachos.pro` → этот лендинг (сервер/хостинг статики)
- `app.outreachos.pro` → сервер приложения

## Заметки

- Шрифты **self-hosted** в `fonts/` — никаких внешних CDN (важно для РФ-аудитории и стабильности).
- Заявка с беты уходит в `POST https://app.outreachos.pro/api/demo-lead` с `source=beta`. Страница читает ответ: успех показывает только после «200», при отказе просит повторить.
- Защита от роботов: форма шлёт поле `open_seconds` — сколько секунд прошло от открытия страницы до отправки. Меньше пяти — портал помечает заявку «Спам» и не сообщает о ней в General. Пустое поле — обычная заявка. Скрипт обязан слать `name`: заявку без него портал считает отправленной мимо страницы и проверяет строже. Правила — в репозитории Portal, `app/src/lib/demoLead/spam.ts`.
- Яндекс Метрика: счётчик `110060586` стоит на всех трёх страницах. После принятой заявки страница беты отправляет цель `beta_lead`. В счётчике включена запись всех полей, поэтому у каждого поля формы стоит класс `ym-disable-keys`: с ним контакты не попадают в Вебвизор. Новому полю тоже ставь этот класс.
- Откуда пришёл посетитель: главная и `page.js` пишут одну и ту же запись вкладки `oos_attribution`, форма отправляет её вместе с заявкой. Меняешь правило в одном файле — поменяй и в другом.
- Скрытые dev-режимы прежней главной для правок схемы в герое: `#edit` (перетащить подписи), `#editfx` (перетащить пути частиц). На обычных пользователей не влияют — активны только при наличии хэша в URL.
