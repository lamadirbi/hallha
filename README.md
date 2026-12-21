# حلّها — موقع وبورتفوليو الخدمات الطلابية

موقع تعريفي ثابت (Static) بالعربي واتجاه RTL، بدون أي framework أو build step — HTML + CSS + JS فقط، وخطوط محلية. مستوحى من شخصية البراند الرسمية «رفيقة حلّها».

- **الشعار والهوية:** «حلّها» / HALLHA — «حلّها… وارتاح بالك.» — لكل التخصصات الجامعية، من 5 لـ 50 ₪.
- **🔗 رابط الموقع (نظيف):** **https://hallha.abrdns.com** (على سيرفرك، HTTPS + شهادة Let's Encrypt تلقائية، بدون أي تحذيرات)
- **🔐 لوحة التحكم:** **https://hallha.abrdns.com/dashboard/** (محمية بكلمة مرور — الطلبات والاشتراكات والإحصائيات، تفاصيلها بقسم 5)
- **نسخة احتياطية:** https://lamadirbi.github.io/hallha/ (GitHub Pages — الموقع الثابت بس، بدون لوحة التحكم)
- **الرابط القديم:** `hallha.169.58.236.15.nip.nu` → بيعمل تحويل تلقائي لـ `hallha.abrdns.com` (دومين `nip.nu` المشترك محظور عند Google Safe Browsing)
- **مستودع GitHub:** https://github.com/lamadirbi/hallha
- **دليل الصفحة (بايو، هايلايت، بوستات، قوالب ردود):** [`brand/launch-kit.md`](brand/launch-kit.md)
- **الشخصية الرسمية وقواعد استخدامها:** [`brand/character/README.md`](brand/character/README.md)
- **الموقع الجاهز للرفع:** مجلد [`site/`](site) — أو المضغوط `hallha-site.zip` (بمحتويات `site` مباشرة، تفكّه جوّا web root).
- **سكيلز المشروع:** `.qoder/skills/hallha-brand-site/` (بجذر الـ workspace) — فيها نظام الشغل والهوية وطريقة النشر.

---

## 1) شو موجود بالموقع؟

| القسم | المحتوى |
|---|---|
| Hero | عنوان «واجبك… محلول بذكاء، وبسعر بيريّح جيبك.» + شخصية البراند داخل قوس وردي + بطاقة طلب جديدة + ملاحظات «مش بس هندسة! / لكل التخصصات الجامعية» + زر واتساب + زر «عبّي طلب خدمة» |
| شريط التخصصات | هندسة، طب، تمريض، صيدلة، قانون، إدارة أعمال، محاسبة، تربية، آداب، إعلام، تصميم، علم نفس، تكنولوجيا معلومات، برمجة، كويزات، واجبات بخط اليد، تقارير وتوثيق، ومشاريع برمجية |
| الخدمات | 6 خدمات: حل واجبات، كويزات، بخط اليد، مشاريع برمجية، تقارير وتوثيق، تعديلات ومتابعة + شريط مواد لكل التخصصات |
| أعمالنا | 8 نماذج مع فلاتر (الكل / مشاريع برمجية / كويزات / واجبات): نظام الصالة الرياضية (C# + فيديو)، تحويل العملات (C#)، نظام مكتبة Java (ZIP قابل للتحميل)، TaskFlow (تطبيق ويب حي)، 3 كويزات (PDF + HTML)، واجب بخط اليد A4 (PDF + PNG) |
| الأسعار `#pricing` | 4 أسعار فردية: كويز 5–10 ₪، واجب عادي 10–20 ₪، بخط اليد 15–25 ₪، مشروع برمجي 25–50 ₪ + **باقات الاشتراك حسب المدة `#plans`** (3 باقات): باقة الشهر 150 ₪ (حتى 20 كويز أو مشروع)، باقة الشهرين 180 ₪ (حتى 30)، باقة الفصل الدراسي 230 ₪ لـ 3 أشهر (حتى 40 — الأكثر اشتراكاً) — دفعة وحدة أو دفعات شهرية، وكل باقة بزر واتساب برسالة جاهزة |
| طريقة الطلب | 4 خطوات + 4 مميزات + زر «اطلب خدمتك» |
| **اطلب خدمتك `#request`** | نموذج طلب: الاسم، التخصص الجامعي، نوع الخدمة، المادة/المساق، موعد التسليم، كيف عرفت عنا، تفاصيل الخدمة → بيجهّز رسالة واتساب كاملة عالرقم 970592533678 ويفتحها بتبويب جديد (+ رابط احتياطي) + **بيبعت نسخة تلقائياً للوحة التحكم** (`/api/public-request.php`) |
| الأسئلة الشائعة | 7 أسئلة أكورديون (منها «هل الخدمة لكل التخصصات ولا للهندسة بس؟» و«هل في باقات اشتراك للطلبة؟» — تشرح الباقات الثلاث حسب المدة والدفعات الشهرية) |
| تواصل | أزرار واتساب + بطاقات (واتساب مفعّل / انستغرام وفيسبوك بيتفعّلوا أول ما تنحط روابطهم) |
| إضافات | قائمة موبايل، شريط تقدّم القراءة، زر للأعلى، أنيميشن ظهور، modal لكل عمل مع رابط عميق `#work-<id>` |

### الهوية البصرية
- **الألوان:** كحلي `#232A54` · ورقي وردي فاتح `#FDF4F8` · وردي `#F8A9CB` · أزرق `#86A9F4` (وردي بارد يميل للأبيض + أزرق بارد).
- **الخطوط:** Alexandria (عناوين) · IBM Plex Sans Arabic (نصوص) · Space Grotesk (أرقام/لاتيني) · Aref Ruqaa (لمسة خط اليد).
- **الشخصية:** بنت شابة، شعر بني طويل مموّج، نظارة شمسية وردية عالراس (بدون حجاب)، ترنش بني قصير بحزام، قميص وردي مغبّر، جينز واسع فاتح، سنيكرز بني، شنطة وردية مبطّنة — أسلوب 3D أنيميشن. التفاصيل الكاملة بـ `brand/character/README.md`.

### الملفات المهمة
```
hallha/
├─ site/                          ← الموقع الثابت (بيروح عالسيرفر + gh-pages)
│  ├─ index.html
│  ├─ robots.txt
│  ├─ assets/
│  │  ├─ css/styles.css
│  │  ├─ js/config.js             ← ⚙️ روابط التواصل (واتساب مفعّل / انستغرام / فيسبوك)
│  │  ├─ js/app.js                ← الأزرار + نموذج الطلب → واتساب + API + أعمالنا/المودال
│  │  ├─ fonts/                   ← خطوط محلية (بدون Google Fonts)
│  │  ├─ img/logo-mark.svg, mascot.jpg, mascot-poses.jpg, og-cover.png, works/*.png
│  │  └─ video/gym-demo.mp4       ← فيديو عرض الصالة الرياضية
│  ├─ samples/                    ← TaskFlow الحي + الكويزات + بخط اليد
│  └─ downloads/java-library.zip
├─ dashboard/                     ← 🔐 لوحة التحكم (بتنرفع مع السيرفر بس — مش جزء من gh-pages)
│  ├─ index.html                  ← واجهة عربية RTL بكاملها (دخول + نظرة عامة + طلبات + اشتراكات + تغيير كلمة المرور)
│  └─ api/                        ← PHP 8.4 + SQLite (بتنرفع لمجلد /api/ بالـ web root)
│     ├─ _bootstrap.php           ← الإعدادات + مخطط قاعدة البيانات + الجلسات + JSON/CSV helpers
│     ├─ auth.php                 ← login/logout/change_password + حماية من المحاولات (5 غلط → قفل 5 دقايق)
│     ├─ orders.php               ← CRUD الطلبات + فلترة/بحث + تصدير CSV
│     ├─ subscriptions.php        ← CRUD الاشتراكات + تصدير CSV
│     ├─ stats.php                ← إحصائيات النظرة العامة
│     └─ public-request.php       ← استقبال طلبات نموذج الموقع (بدون تسجيل دخول + rate limit 10/10د لكل IP)
├─ brand/
│  ├─ character/                  ← صور الشخصية (hero, poses, expressions, angles, turnaround) + README
│  ├─ source/brand.html           ← مصدر تصاميم الهوية (بروفايل، غلاف، بوست، هايلايت)
│  ├─ source/stories.html         ← مصدر صور الستوري للهايلايتات (14 سلايد: ?h=<key>&i=<n>)
│  ├─ exports/                    ← المخرجات الجاهزة PNG (منها highlight-<key>-story-<n>-1080x1920.png)
│  └─ launch-kit.md               ← بايو + بوستات + هايلايت + قوالب ردود
│  └─ video-scripts.md            ← سكريبتات سلسلة الريلز (20 فيديو: هوك + نص + CTA لكل موضوع بالموقع)
├─ samples-src/                   ← مصادر تصاميم/أغلفة النماذج
├─ tools/                         ← سكربتات التطوير والفحص (مش جزء من الموقع)
├─ deploy/nginx-hallha.conf       ← نموذج إعداد Nginx
├─ README.md
└─ hallha-site.zip                ← نسخة مضغوطة من site/ للرفع السريع
```

---

## 2) معاينة محلية

- **الأسهل:** افتح `site/index.html` بالكروم مباشرة.
- **أفضل (يحاكي السيرفر):** من مجلد `hallha`:
  ```bash
  cd site
  python -m http.server 8080
  # افتح http://localhost:8080
  ```

---

## 3) ⚙️ إعدادات التواصل (`site/assets/js/config.js`)

```js
window.HALLHA_CONFIG = {
  whatsapp: "970592533678",   // ✅ مفعّل — كل الأزرار + نموذج الطلب بيبعتوا عليه
  instagram: "",              // ← حط رابط الصفحة الكامل لما تفتحها
  facebook: "",               // ← حط رابط الصفحة الكامل لما تفتحها
  defaultMessage: "مرحباً حلّها 👋 بدي أطلب حل واجب/مشروع."
};
```

- **واتساب:** كل أزرار «اطلب واجبك» و«اطلب كويز» بتفتح `https://wa.me/970592533678?text=...` برسالة جاهزة، ونموذج «اطلب خدمتك» بيبني رسالة كاملة بتفاصيل الطلب (اسم، تخصص، نوع الخدمة، مادة، موعد، مصدر، تفاصيل) ويفتحها عالواتساب — الطالب بس بيراجع ويضغط «إرسال» (بدون أي سيرفر أو API keys).
- **انستغرام/فيسبوك:** لما تعبّي روابطهم بتتفعّل بطاقاتهم بالموقع تلقائياً؛ وهي فاضية حالياً فمخفية.
- ⚠️ لا تحط أي روابط وهمية — بس الروابط الحقيقية.

> بعد تعديل `config.js` اعمل تحديث للصفحة (أو Ctrl+F5).

---

## 4) الرفع والنشر

### الحالة الحالية — مرفوع وشغّال ✅

| الوجهة | الرابط | الملاحظات |
|---|---|---|
| **السيرفر (الرسمي)** | **https://hallha.abrdns.com** | Contabo `169.58.236.15` — aaPanel + Nginx + Let's Encrypt. دومين `abrdns.com` (CloudDNS) A record → `169.58.236.15`؛ نظيف عند Google Safe Browsing ✅ |
| GitHub Pages (احتياطي) | https://lamadirbi.github.io/hallha/ | من فرع `gh-pages` — نظيف بدون تحذيرات |
| القديم | http://hallha.169.58.236.15.nip.nu | 301 → `https://hallha.abrdns.com` (لأن `nip.nu` كامل محظور عند Google Safe Browsing) |

> **ملاحظة عن `nip.nu`:** Google Safe Browsing حاظر دومين `nip.nu` المشترك كامل (كل `*.nip.nu` بيطلع عليه «Dangerous site» بكرووم — حتى zikra/farah/aboodi/radarbusiness)، بينما الـ IP `169.58.236.15` نظيف. لهدا نقلنا HALLHA على `hallha.abrdns.com` وخلّينا `nip.nu` يعمل تحويل إله.

**تفاصيل النشر عالسيرفر:**
- Web root: `/www/wwwroot/hallha` (مالكه `www:www`) — فيه `site/` (الموقع) + `dashboard/index.html` + `api/*.php`.
- **قاعدة البيانات:** SQLite بملف `/www/wwwroot/hallha-data/hallha.sqlite` (خارج الـ web root نهائياً، المجلد `www:www` بصلاحيات `750`، وبيتصنع تلقائياً أول مرة). **للنسخ الاحتياطي:** انسخ هاد الملف.
- Vhost الجديد: `/www/server/panel/vhost/nginx/hallha.abrdns.com.conf` — HTTP (acme + redirect) + HTTPS، **منفصل تماماً عن باقي المواقع**. فيه ببلوك 443:
  - `location ^~ /api/` → بس الملفات المسموحة (`auth|orders|subscriptions|stats|public-request).php` بتتنفّذ عـ PHP-FPM 8.4 (`unix:/tmp/php-cgi-84.sock`)، وأي شي تاني تحت `/api/` بيرجّع 404 (حتى `_bootstrap.php`).
  - `location ^~ /dashboard/` → فيه هيدرات `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` + HSTS.
- Vhost القديم: `/www/server/panel/vhost/nginx/hallha.169.58.236.15.nip.nu.conf` — صار redirect فقط لـ `hallha.abrdns.com` + acme-challenge (للشهادة القديمة).
- الشهادة: `/etc/letsencrypt/live/hallha.abrdns.com/` — certbot webroot + `certbot.timer` + renew hook بيعمل nginx reload (dry-run نجح). شهادة `hallha.169.58.236.15.nip.nu` لسا موجودة للتجديد بس.
- HTTP → HTTPS redirect تلقائي + HSTS.

**إعادة الرفع بعد أي تعديل على الموقع:**
```bash
cd hallha
powershell -NoProfile -Command "Compress-Archive -Path 'site\*' -DestinationPath 'hallha-site.zip' -Force"
# ارفع hallha-site.zip لـ /tmp على السيرفر (scp/sftp)، وبعدها:
unzip -oq /tmp/hallha-site.zip -d /www/wwwroot/hallha && chown -R www:www /www/wwwroot/hallha
```
**بعد تعديل لوحة التحكم أو الـ API:** ارفع `dashboard/index.html` → `/www/wwwroot/hallha/dashboard/` وملفات `dashboard/api/*.php` → `/www/wwwroot/hallha/api/` ثم `chown -R www:www /www/wwwroot/hallha`. (مجلد `dashboard/` مش جوّا `site/` وما بينرفع على gh-pages أبداً.)

**تحديث GitHub:**
```bash
git add -A && git commit -m "..." && git push origin main
# تحديث نسخة gh-pages من محتويات site/ (من جذر hallha) — مرّر GIT_INDEX_FILE لكل أمر لحاله (لا تعمله export وإلا رح يخرب commit الـ main!)
IDX="$PWD/.git/idx-pages"; rm -f "$IDX"
(cd site && GIT_INDEX_FILE="$IDX" git --work-tree=. add -A .)
TREE=$(cd site && GIT_INDEX_FILE="$IDX" git --work-tree=. write-tree)
COMMIT=$(git commit-tree "$TREE" -m "Deploy HALLHA site (gh-pages)")
git branch -f gh-pages "$COMMIT" && rm -f "$IDX"
git push -f origin gh-pages
```

### قاعدة رفع المشاريع الجاية على نفس السيرفر (سب-دومين لكل مشروع)
1. سب-دومين نظيف: المستخدم عنده CloudDNS ويعمل سب-دومينات مجانية زي `hallha.abrdns.com` (A record → `169.58.236.15`) — استخدمها (نظيفة عند Google Safe Browsing). بدائل: دومين خاص (`<اسم>.<دومينك>` A → `169.58.236.15`) أو `*.duckdns.org` جديد (يتضاف من موقع DuckDNS وأنت مسجّل دخول). ⚠️ **لا تستخدم `nip.nu`** — الدومين المشترك كامل محظور عند Google Safe Browsing وكروم بيعرض «Dangerous site» لكل `*.nip.nu`.
2. Web root جديد `/www/wwwroot/<اسم-المشروع>` + ملف vhost جديد `/www/server/panel/vhost/nginx/<domain>.conf` — **بدون أي تعديل على vhosts ثانية**.
3. `/www/server/nginx/sbin/nginx -t && /www/server/nginx/sbin/nginx -s reload`.
4. شهادة SSL: `certbot certonly --webroot -w /www/wwwroot/<اسم> -d <domain>` ثم بلوك 443.
> ملاحظة: `sslip.io` و`nip.io` بيرجّعوا IP غلط، `traefik.me` محجوب، `is-a.dev` بده موقع غير تجاري. لحد ما يتوفر سب-دومين نظيف، رابط المشاركة النظيف هو GitHub Pages: `https://lamadirbi.github.io/hallha/`.

---

## 5) 🔐 لوحة التحكم — https://hallha.abrdns.com/dashboard/

واجهة عربية RTL بكاملها (ملف واحد `dashboard/index.html` + API PHP 8.4 + SQLite) بنفس هوية البراند.

| القسم | شو بيعمل |
|---|---|
| تسجيل الدخول | كلمة مرور واحدة (`admin_password_hash` بجدول `settings`) — بعد 5 محاولات غلط بيتقفل الدخول 5 دقايق. الجلسة كوكي `hallha_dash` (HttpOnly + Secure + SameSite=Lax) |
| نظرة عامة | بطاقات: طلبات جديدة / قيد التنفيذ / مكتملة (+إيرادها) / إجمالي (+هذا الشهر) / اشتراكات نشطة (+تجديد خلال 7 أيام) / قيمة الاشتراكات النشطة + آخر الطلبات + إجراءات سريعة |
| الطلبات | بحث + فلتر بالحالة + جدول (تاريخ، طالب/تخصص/هاتف برابط واتساب، خدمة/مصدر، مادة/تفاصيل/ملاحظات، تسليم، سعر، حالة) + إضافة/تعديل modal + تغيير الحالة مباشرة + حذف + **تصدير CSV** (`?action=export`) |
| الاشتراكات | بطاقات (نشط، قيمة الاشتراكات النشطة، تجديد خلال 7 أيام) + بحث/فلتر + جدول (طالب، باقة، سعر، بداية، تجديد، حالة) + إضافة/تعديل مع **باقات جاهزة حسب المدة** (الشهر 150 / الشهرين 180 / الفصل الدراسي 230 / تفصيل خاص) بتعبّي السعر الإجمالي تلقائياً وتحسب التجديد = البداية + مدة الباقة (شهر / شهرين / 3 أشهر) + حذف + **تصدير CSV** |
| كلمة المرور | تغيير من داخل اللوحة (الحالية + الجديدة 8 أحرف عالأقل) |

- **الطلبات من الموقع:** نموذج «اطلب خدمتك» بيبعت `POST /api/public-request.php` (JSON، بدون تسجيل دخول، rate limit 10 طلبات/10 دقايق لكل IP، ورفض أي Origin غير `https://hallha.abrdns.com`) وبيظهر الطلب باللوحة فوراً بحالة «جديد» ومصدره «… — الموقع». الإرسال fire-and-forget فما بيأخّر أو يمنع فتح واتساب، وعلى GitHub Pages (بدون PHP) الفشل صامت.
- **الأمان:** كل الـ API (ما عدا `auth.php` GET و`public-request.php`) بتطلب جلسة مصرّح فيها (401 غير هيك)؛ كل POST بيتحقّق من `Origin`؛ كل النصوص بتتنظّف وبحد أقصى للطول؛ الواجهة بتعمل HTML-escape لكل البيانات؛ قاعدة البيانات برا الـ web root.
- **إعادة تعيين كلمة المرور من السيرفر** (لو نسيتها):
  ```bash
  /www/server/php/84/bin/php -r 'require "/www/wwwroot/hallha/api/_bootstrap.php"; $pdo = db(); set_setting($pdo, "admin_password_hash", password_hash("باسورد-جديد-قوي", PASSWORD_DEFAULT)); echo "done\n";'
  chown -R www:www /www/wwwroot/hallha-data
  ```
- **تشغيل محلي للاختبار:** `HALLHA_DATA_DIR=... HALLHA_ALLOWED_ORIGIN=http://127.0.0.1:8099 php -S 127.0.0.1:8099 -t <مجلد فيه site + dashboard + api>` (الـ env vars اختيارية للتطوير بس؛ الإنتاج بيستخدم `/www/wwwroot/hallha-data` و`https://hallha.abrdns.com`).

---

## 6) كيف تضيف شغل/نموذج جديد مستقبلاً؟

1. حط الصور/الملفات الجديدة داخل `site/assets/img/works/` و/أو `site/samples/…`.
2. بـ `site/assets/js/app.js`: ضيف كائن جديد داخل `WORKS` (نفس الشكل: `cat`, `tags`, `title`, `lead`, `cover`, `facts`, `features`, `gallery`, `actions`…).
3. بـ `site/index.html`: انسخ كرت `.work-card` وبدّل: `data-work`, `data-cat`, الصورة، العنوان، الوصف، الرابط — وحدّث أرقام العدّادات جنب الفلاتر.
4. شغّل `node tools/site-check.js` وتأكد إن كل شي تمام (`ALL CHECKS PASSED`).

**إعادة توليد تصاميم الهوية:**
```bash
cd tools && node render-brand.js      # يحدّث brand/exports/*.png من brand/source/brand.html + stories.html (الأغلفة + 14 صورة ستوري للهايلايتات)
# وبعدها انسخ الغلاف للموقع:
cp ../brand/exports/cover-1640x856.png ../site/assets/img/og-cover.png
```
صور الستوري للهايلايتات (1080×1920) موجودة بـ `brand/exports/` باسم `highlight-<key>-story-<n>-1080x1920.png` — التفاصيل والترتيب في `brand/launch-kit.md` (قسم 4 و5).

---

## 7) أدوات التطوير والفحص (اختياري — للمطور)

داخل `tools/` (محتاجة Node + Chrome على `C:/Program Files/Google/Chrome/Application/chrome.exe`):

```bash
cd tools
npm install                      # playwright-core (+ ssh2 للنشر)
node site-check.js               # فحص شامل: ديسكتوب + موبايل + 1024px + نموذج الطلب + modals + روابط + TaskFlow
node render-brand.js             # إعادة توليد تصاميم الهوية
node render-samples.js           # إعادة توليد أغلفة النماذج والـ PDFs
```
نتيجة الفحص الكاملة الحالية: **ALL CHECKS PASSED** (8 أعمال، 3 كويزات، بخط اليد، TaskFlow، الفلاتر، الأسئلة، القائمة، الـ deep links، أزرار واتساب 970592533678، نموذج الطلب → واتساب، وكل الصور والملفات تفتح 200/206 بدون أخطاء كونسول).

---

## 8) شو ناقص لإكمال الإطلاق؟

- [x] رقم الواتساب → مفعّل (`970592533678`).
- [x] الموقع منشور على السيرفر بسب-دومين خاص + HTTPS.
- [x] الكود على GitHub + نسخة GitHub Pages.
- [x] لوحة تحكم محمية على `https://hallha.abrdns.com/dashboard/` (طلبات + اشتراكات + إحصائيات + CSV) وطلبات الموقع بتوصلها تلقائياً.
- [ ] **تغيير كلمة مرور لوحة التحكم** (الابتدائية انبعتت بالشات) من زر «تغيير كلمة المرور» جوّا اللوحة.
- [ ] **روابط انستغرام وفيسبوك** لما تفتح الصفحات → تنحط بـ `config.js` وتتفعّل البطاقات.
- [ ] **تغيير باسوردات السيرفر** (root و aapanel) لأنها انبعتت بالشات — مستحسن تغييرها فوراً.
- [x] سب-دومين نظيف على السيرفر: `hallha.abrdns.com` (CloudDNS) + HTTPS + تلقائي التجديد، والقديم `nip.nu` صار تحويل إله.
- [ ] (اختياري) ربط سب-دومين `hallha.abrdns.com` بالـ Dynamic URL تبع CloudDNS إذا تغيّر IP السيرفر مستقبلاً (أو تحديث الـ A record يدوياً؛ السيرفر ثابت فمش ضروري هلق).
- [ ] **فيديوهات الريلز** (صورة + صوت) — الخطوة الجاية.
