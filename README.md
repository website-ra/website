# دار أَرِيج — متجر عطور فاخرة (واجهة أمامية فقط)

موقع إلكتروني سعودي (عربي RTL) لبيع العطور، مبني بتقنيات **HTML5 + CSS3 + JavaScript فقط**.
لا يوجد أي Backend ولا قاعدة بيانات: كل البيانات (المستخدمون، الجلسة، السلة، المفضلة، الطلبات،
الفواتير، النشرة البريدية، رسائل التواصل) محفوظة في **LocalStorage** للمتصفح.

## البنية (كل الملفات في جذر المشروع)

```
index.html  shop.html  product-details.html  wishlist.html  cart.html
checkout.html  invoice.html  track-order.html  about.html  contact.html
faq.html  login.html  register.html  account.html
style.css  responsive.css
main.js  products.js  shop.js  product-details.js  wishlist.js  cart.js
checkout.js  contact.js  auth.js  account.js
manus-routes.json
images/
```

- `style.css` منظومة التصميم (المتغيرات، الهيدر/الفوتر، البطاقات، النماذج، الفواتير، الطباعة).
- `responsive.css` نقاط التوقف: 1440 / 1366 / 1280 / 1100 / 1024 / 900 / 768 / 560 / 420 / 340.
- `products.js` بيانات 12 عطراً + واجهة `Products` (بطاقات، بحث، فرز، تصنيفات، منتجات مشابهة).
- `main.js` طبقة مشتركة: `Utils` (الأسعار، VAT 15% مشمول، شحن 25 ر.س ومجاني فوق 500)،
  `Store` (LocalStorage)، `Layout` (هيدر وفوتر موحّدان + درج الجوال)، `Main` (سلوك عام)،
  `Validate/RULES` (التحقق من النماذج)، `Home` (منطق الصفحة الرئيسية).
- `Layout.render()` تحقن الهيدر والفوتر في `#site-header` و `#site-footer-slot`،
  وتقرأ كل صفحة تصنيفها من `<body data-page="...">`. ترتيب السكربتات ثابت:
  `products.js` ثم `main.js` ثم سكربت الصفحة.
- الفاتورة (`invoice.html`) والتتبع (`track-order.html`) يقرآن من LocalStorage،
  ومنطقهما داخل `checkout.js` و `account.js` تماشياً مع قائمة الملفات المطلوبة.

## حساب تجريبي

`demo@areej.sa` / `Areej2026` (يُنشأ تلقائياً عند أول زيارة لصفحة الدخول إن لم توجد مستخدمون).

## أكواد خصم تجريبية

`WELCOME50` (50 ر.س) · `ARIG10` (10%) · `OUD20` (20% على الخط الفاخر) · `FREESHIP` (شحن مجاني)

## تتبع الطلبات (تجريبي)

حالة الطلب تُحسب من وقت الإنشاء: تأكيد فوري ← تجهيز بعد 6 ساعات ← شحن بعد 24 ←
قيد التوصيل بعد 54 ← تم التسليم بعد 78 ساعة.

## تشغيل المشروع

أي خادم ملفات ثابتة يكفي، من جذر المشروع:

```bash
npx --yes http-server -p 3000 -a 0.0.0.0 -c-1 .
```

ثم افتح `http://localhost:3000/index.html`.

## الصور

- صور المنتجات والأقسام مولّدة خصيصاً للدار بأداة توليد صور (تنسيق فوتوغرافي فاخر).
- بعض صور الأقسام من مكتبات صور مفتوحة الرخصة (Pexels / Unsplash) برخصة مجانية للاستخدام التجاري دون نسب،
  واسم الملف في `images/` يوضح محتواه.
- الأيقونات خط أيقونات (Font Awesome) والصور كلها PNG/JPG/WebP — لا استخدام لأي SVG.
- شعار الدار صورة PNG مولّدة برمجياً (`images/favicon.png`) بدون SVG.

## ملاحظات

- الدفع محاكى بالكامل في صفحة إتمام الطلب (لا بوابة دفع حقيقية ولا اتصال بالشبكة).
- مسح بيانات التجربة: من حسابك أو عبر `localStorage.clear()` في أدوات المطور.
