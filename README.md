# Marcha Ballerina — תבנית האתר

## ⚠️ לקרוא לפני כל בנייה

**`dist/` מעודכן יותר מ-`src/`. בנייה מחדש תוריד מהאתר דברים שרצים בו היום.**

הקובץ הבנוי שבתיקיית `dist/` הוא בדיוק מה שרץ באתר החי. קבצי המקור שב-`src/` ישנים ממנו:
מישהו בנה גרסה חדשה והעלה אותה לשרת בלי לדחוף לכאן את המקור שממנו היא נבנתה.

מה שקיים ב-`dist/` ולא קיים ב-`src/`:

| מה | בקובץ הבנוי | במקור |
|---|---|---|
| הירו בעמוד הבית | **וידאו** (`marcha-hero-desktop.mp4`, `marcha-hero-mobile.mp4`) | תמונות סטילס בלבד |
| תמונות הקטגוריות | `marcha-cat-round-tile-v2`, `marcha-cat-pointed-1376x768-1`, `marcha-cat-boots-tile` | גרסאות ישנות יותר |
| באנרים לעמודי קטגוריה | `marcha-cat-*-banner-1980x500-1` | לא קיימים |

הרצת `npm run build` על המקור הנוכחי תייצר קובץ שמוחק את שלושת אלה מהאתר.
זה כבר קרה פעם אחת, ב-21.12.2026, ותוקן בשחזור הקובץ הבנוי.

### מה לעשות

1. **אם יש לך את קוד המקור האמיתי** (התיקייה שממנה נבנתה הגרסה עם הווידאו): לדחוף אותו לכאן
   לפני כל שינוי. זה מסיר את הבעיה לתמיד.
2. **כל עוד הוא חסר**: לא לבנות מחדש. שינוי ויזואלי קטן אפשר להוסיף כתוסף נפרד
   (ראו `marcha-flash-sale` כדוגמה), בלי לגעת בתבנית.
3. **לפני כל פריסה**, גם אחרי שהמקור יסתדר: להשוות את הקובץ שנבנה מול זה שרץ באתר.
   השוואה מהירה שתופסת רגרסיות:

   ```bash
   curl -s "https://marchaballerina.com/wp-content/themes/marcha-react-theme/dist/assets/app.js?x=$RANDOM" -o live.js
   # כל מחרוזת עברית שקיימת ב-live.js וחסרה בבנייה החדשה היא תוכן שנפל
   ```

### הכלל שמונע את זה

כל בנייה שעולה לאתר נדחפת לכאן באותו יום, עם המקור שלה. אתר שמריץ קוד שלא קיים
בשום מערכת גיבוי הוא אתר שאפשר לאבד.

---

## פריסה

האתר מושך עדכונים מהענף `main` דרך **עיצוב → עדכון תבנית Marcha** בניהול האתר.
התוסף `inc/updater.php` מוריד את ה-zip של `main` ומעתיק אותו על התבנית.
מספר הגרסה נקרא מ-`style.css`, אז כל פריסה צריכה העלאה שלו.

## מבנה

| תיקייה | מה יש בה |
|---|---|
| `src/` | מקור React (Vite). **ישן מ-`dist/`, ראו למעלה** |
| `dist/` | הקובץ הבנוי שהאתר טוען בפועל |
| `inc/` | צד שרת: מבצע שלישיית נעליים, ביקורות, SEO, מיילים, אינסטגרם, עדכון התבנית |
| `functions.php` | טעינת הנכסים ושלד העמוד |
| `shabbat.php` | סגירת החנות בשבת ובחג |

## מבצע 3 נעלי בובה ב-379 ₪, ועם מגף ב-300 ₪

מחיר השלישייה הוא 379 ₪. כשיש בסל מגף (קטגוריה `boots`) כל שלישייה עולה 300 ₪, והמגף נשאר במחירו.
שלישייה שמחירה הרגיל נמוך ממחיר המבצע (מידות קטנות, 3 × 119) נשארת במחיר הרגיל.
המחירים מוגדרים בשני מקומות שחייבים להתאים: `inc/bundle.php` והקבוע `total` / `totalWithBoots` ב-`dist/assets/app.js`.

יושב ב-`inc/bundle.php` כעמלה שלילית בסל. **מגפיים מוחרגים ממנו** דרך
`marcha_bundle_excluded_categories()` (הקטגוריות `boots` ו-`winter`), כך שמגף לא נספר
בשלישייה ולא מקבל ממנה הנחה. קופונים נחסמים כשהמבצע חל, אחרת אותה הנחה יורדת פעמיים.
לכן הנחה על מגפיים נעשית כמחיר מבצע על המוצר, לא כקוד קופון.

## 22.12.2026: the rebuild happened anyway

Version 0.6.30 and 0.6.31 rebuilt `dist/` from `src/` to fix the product SEO title.
The rebuild dropped the video hero and the newer category tiles from the live site,
exactly as the warning above says it would.

0.6.32 restores the served bundle and carries the SEO title fix as a hand patch on
top of it (`__mchaSERVED`, `__mchaStands`, `__mchaPlain` at the head of
`dist/assets/app.js`). `src/pages/Product.jsx` keeps the readable version.

Until `src/` is reconstructed, do not run a build. Change `dist/` directly, or add a
separate file next to it, and check afterwards:

    curl -s "https://marchaballerina.com/wp-content/themes/marcha-react-theme/dist/assets/app.js?ver=$(date +%s)" \
      | grep -c marcha-hero-desktop   # must be 1, not 0
