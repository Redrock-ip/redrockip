# REDROCK 正式站前端更新包

此包基于 V162 七语视觉稿，包含 308 个页面。九类产品介绍和价格已合并至产品总览。原价格链接跳转至对应语言的产品总览。工具栏包含代理检测、设备检测、代理打乱、电脑环境检测和 Claude 环境检测。

控制台「账户与账单」已恢复 CDK 管理，中文路径为 `/dashboard/cdk`，英文路径为 `/en/dashboard/cdk`。演示码仅在当前标签页的会话内有效，无法修改真实账户额度。GitHub Pages 上的「前往原站管理 CDK」打开 `https://redrock-ip.com/dashboard/cdk`。部署到原站域名时，请保留现有 CDK 业务路由，避免将真实兑换入口指回演示页。

AI 专线详情页位于 `/products/ai-dedicated-line` 和 `/zh/products/ai-dedicated-line`。选购按钮直接打开购买页的第 4 个选项。参考目录将美国 AI 优化线路单独归入 AI 专线，提供 30、60、120、360 天四档，30 天参考价为 $9.00/IP。上线前请核对商品映射，以服务端目录、报价和库存为准。缺少 AI 商品时，此项不可下单，其他八项照常接收实时目录。

演示源码保存在 `source/`，版本见 `REVISION.txt`。构建产物 `dist/` 不会使用演示账户完成第三方授权或模拟支付。GitHub、Discord 需配置相应服务端授权入口。

## 代理列表导出 Clash 配置

在静态住宅、静态住宅日租、数据中心、AI 专线和直播专线的代理列表中，点击「原始 IP」或「中转代理」旁的二维码图标，在同一弹窗中选择 Shadowrocket、Nekobox、V2ray 或 Clash。选择 Clash 后可下载 YAML 或复制配置。文件与剪贴板内容包含明文凭证，请勿上传至公共服务。

转换只读取当前行。原始 IP 使用 `ip`，中转代理使用 `directIp`，出口 `outIp` 不参与连接。带协议的地址、节点对象或记录的 `protocol` 字段可以指定 HTTP 或 SOCKS5。旧版 `主机:端口:用户名:密码` 字符串未标注协议时沿用现有 SOCKS5 约定，不按端口推断。密码可包含冒号。用户名含冒号时，请使用独立凭证字段或对用户名和密码分别进行百分号编码的 URI。

每份文件只含一个节点。规则模式使用该节点处理匹配流量，默认本机混合端口为 7890，关闭局域网访问和代理组 UDP。导出不写入系统代理或 TUN 设置。配置在浏览器内由随站点提供的 js-yaml 4.1.1 序列化，下载和复制都不依赖外部转换服务。

运行 `node --test source/scripts/clash-profile.test.mjs` 可检查字段、规则引用、转义与错误处理。设置环境变量 `MIHOMO_BIN` 指向本地 Mihomo 可执行文件，可同时使用独立临时目录执行 `-t` 校验。测试只用虚构节点。

## 部署

1. 将现有站点与路由配置备份后，在测试域名或现有服务的测试环境中验证。将 `dist/` 的内容部署到站点根目录，确保英文首页 `/`、中文首页 `/zh` 和静态资源路径可访问。
2. 按 [接口接入说明](CONNECT-API.md) 填写 `dist/redrock-backend.js`。正式仓库的对应配置文件是 `release-tools/redrock-backend.js`，重建时会复制该文件。
3. 将无扩展名路径指向同名 HTML 文件。以 [Nginx 路由片段](deploy/nginx-routes.conf) 为例保留原来的 API、支付回调、登录回调、账户授权、注册和密码找回接口、服务条款、隐私政策和账户设置路由。控制台路径的登录校验继续由现有服务或网关处理。
4. 接上真实接口后，在测试环境依次验收登录、注册、图形验证码和密码重置、九类产品的套餐与库存、优惠码、报价、购买、订单、充值、用量和推广数据。确认资费与套餐同步后再切换正式流量。

`dist/` 是部署目录。`source/` 保留可编辑的视觉稿与七种语言的构建资源。`release-tools/` 生成前端产物，移除模拟订单、支付和账户数据，保留明确标注的 CDK 演示。GitHub Pages 从 `main` 分支的 `dist/` 自动构建并发布。

## 首页按地区显示语言

在正式站部署七种语言的首页后，在腾讯云 EdgeOne 的「边缘函数」中新建并部署 [首页分流函数](deploy/edgeone-home-language.js)。将函数触发规则绑定到域名 `redrock-ip.com`，URL 路径精确匹配 `/`。

首页优先采用 URL 中的 `lang` 参数或用户保存的语言。没有明确选择时，函数读取边缘节点提供的地区码。中国大陆对应简体中文（`/zh`），香港、澳门和台湾对应繁体中文（`/zh-hant/`）。日本、韩国、法国、德国分别对应 `/ja/`、`/ko/`、`/fr/`、`/de/`。多语言地区和未知地区会参考浏览器语言。英文首页为 `/`，明确选择英文可用 `/?lang=en`。

函数仅处理首页 GET 和 HEAD 请求，临时跳转保留查询参数并禁止缓存。GitHub Pages 不运行 EdgeOne 函数。其他语言首页可从语言菜单进入。英文和简体中文的公开内容保留原有搜索收录设置，其他五种语言暂时保留 `noindex`。

公开价格默认展示 2026-11-18 整理的最低单位起价和地区概括。接入 `loadStartingPrices` 后可同步公开起价。购买页在实时目录未加载时可切换浏览九类产品及历史套餐参考。创建订单需要实时目录和服务端报价。登录、充值和连接配置操作在各自接口启用后可用。订单、用量、推广、余额和账户统计使用正式账户接口填充。动态住宅代理和动态移动住宅生成页可按 UTC+8 查询最多 30 天，查看请求指标、使用趋势、国家分布和热门目标域名。动态不限量页包含已购买密钥列表、带宽和连接趋势，接口字段详见接入说明。

正式页面标题与站内品牌显示统一为 `REDROCK`。若现有服务通过 SEO 中间件独立生成账号页标题，请同步更新其中的站点名称。

支持浏览器导航事件时，站内跳转等待约 200 毫秒后才显示居中的双轨弧线。购买页与进出购买页的跳转已排除。付款返回订单页后，小窗根据 `loadPaymentStatus` 查询结果展示确认中或已支付状态。回调参数与返回字段见 [接口接入说明](CONNECT-API.md#外部支付返回)。

英文博客位于 `/blog`，中文博客位于 `/zh/blog`，文章继续使用现有路径。构建会生成页面 canonical、互相对应的中英文 `hreflang`、分享摘要、博客文章结构化数据，以及 `robots.txt`、`sitemap.xml` 和两份子站点地图。账户与控制台页面使用 `noindex`。站点地图包含现有应用继续提供的 `/terms`、`/privacy` 及其中文路径。上线时保留这些路由。

## 本地查看

在仓库根目录运行 `python -B deploy/preview.py` 可查看[中文演示版](http://127.0.0.1:4173/?lang=zh-CN)。运行 `python -B deploy/preview.py --release` 可查看[中文发布版](http://127.0.0.1:4174/zh)。二者仅监听本机，支持无扩展名路由、Gzip 和 ETag 文件校验。

运行 `python -B deploy/test_preview.py` 可逐个请求两套站点的 HTML、CSS 和 JavaScript，核对解压后内容并统计传输体积。统计范围只含代码，不含图片与外部字体。浏览器不接受 Gzip 时仍可读取原文件。

正式部署时请合并 [Nginx 路由片段](deploy/nginx-routes.conf) 中静态文件的 Gzip 配置，或在托管平台启用等效压缩。上线后用浏览器网络面板核对响应头 `Content-Encoding` 和实际传输量。仅复制 `dist/` 无法更改服务器的压缩设置。

也可以用 Python 的基础静态服务器直接检查文件。

```sh
python -m http.server 8000 --directory dist
```

直接打开 `http://localhost:8000/index.html`、`/zh/index.html` 或 `/dashboard/purchase.html`。Python 的简易服务器只适合快速查看带文件扩展名的页面。完整的无扩展名路由和语言切换使用部署配置验证。

## 重建

在更新包根目录执行以下命令。修改中文视觉稿时，可调整 `source/dist/`、`source/workspace-templates/` 及 `source/scripts/`，再按具体改动重新生成页面。修改双语文案时可编辑 `source/locales/`。正式构建使用已有的两种语言页面。

```sh
python -m pip install -r release-tools/requirements-build.txt
python release-tools/build-release.py
```

需重新生成各语言页面时，在正式构建前运行 `python source/locales/build-english.py`。常规页面搜索标题与摘要保存在 `source/data/seo-pages.json`，产品详情和博客分别在 `source/data/product-pages.json`、`source/data/blog-posts.json` 中维护。构建会替换根目录的 `dist/`，请把持久的接口改动保存在 `release-tools/redrock-backend.js`。

`REVISION.txt` 记录视觉稿原始提交。发布入口与视觉稿源码的校验值见 `SHA256SUMS.txt`。
