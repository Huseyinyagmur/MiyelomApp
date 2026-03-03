# Miyelom Takip Uygulaması (React Native)

Bu proje, Multipl Miyelom hastalarının günlük durumlarını, beslenme, egzersiz ve ağrı seviyelerini takip edebilmeleri için geliştirilmiş Firebase tabanlı bir mobil sağlık uygulamasıdır.

Uygulama, role dayalı kimlik doğrulama (Role-Based Authentication) altyapısına sahip olup, Yönetici (Admin) ve Hasta (Kullanıcı) olmak üzere iki farklı panele ayrılmıştır.

---

## 🔐 Test Hesapları

Uygulamadaki rol yönetimini ve farklı arayüzleri hızlıca test edebilmeniz için aşağıdaki örnek admin hesabını kullanabilirsiniz:

### Yönetici (Admin) Girişi

- **E-posta:** `admin@test.com`
- **Şifre:** `123456`

_Not: Bu hesapla giriş yapıldığında sistem sizi otomatik olarak Admin Paneline yönlendirecektir. Bu panelden yeni hastalar ekleyebilir ve yönetebilirsiniz._

---

## 🎥 Uygulama Tanıtım Videosu

Uygulamanın çalışır haldeki kısa demo videosunu (YouTube Shorts) aşağıdan izleyebilirsiniz:

👉 https://youtube.com/shorts/S3_XdgBBDz0?si=OusWOAExojvepgln

---

## 📦 APK Dosyası

Uygulamanın derlenmiş Android APK dosyası (boyutu nedeniyle) Google Drive üzerine yüklenmiştir. Uygulamayı Android cihazınızda test etmek için aşağıdaki bağlantıdan güvenle indirebilirsiniz:

👉 [Huseyin_MiyelomApp.apk Dosyasını İndirmek İçin Tıklayın](https://drive.google.com/file/d/1-0jVsdNiVIZODe-7_ItYBr2w_xmK1-0A/view?usp=sharing)

---

## 🚀 Yerelde (Local) Nasıl Çalıştırılır?

Projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki kurulum adımlarını izleyebilirsiniz.

### Gereksinimler

- Node.js
- Java Development Kit (JDK)
- Android Studio
- Android Emülatörü (veya fiziksel Android cihaz)

---

### Kurulum Adımları

1️⃣ Projeyi bilgisayarınıza klonlayın:

```bash
git clone https://github.com/Huseyinyagmur/MiyelomApp.git
```

2️⃣ Proje dizinine girin:

```bash
cd MiyelomApp
```

3️⃣ Gerekli kütüphaneleri (bağımlılıkları) yükleyin:

```bash
npm install
```

4️⃣ Metro sunucusunu başlatın:

```bash
npx react-native start
```

5️⃣ Yeni bir terminal açıp uygulamayı Android cihazda/emülatörde çalıştırın:

```bash
npx react-native run-android
```

---

Projeyi çalıştırmadan önce Android Studio’nun açık olduğundan ve bir emülatörün başlatılmış olduğundan emin olun.
