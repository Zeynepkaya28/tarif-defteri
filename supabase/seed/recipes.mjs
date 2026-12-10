// Örnek tarifler. Fotoğraflar Wikimedia Commons'tan (CC lisanslı).
// `node supabase/seed/recipes.mjs > supabase/migrations/20261210_02_seed.sql`
const C = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const img = (p) => C + p;

export const authors = [
  { id: '5eed0000-0000-4000-a000-000000000001', username: 'ayse_mutfakta', name: 'Ayşe Mutfakta' },
  { id: '5eed0000-0000-4000-a000-000000000002', username: 'usta_eller', name: 'Usta Eller' },
  { id: '5eed0000-0000-4000-a000-000000000003', username: 'tatli_defter', name: 'Tatlı Defter' },
];

export const recipes = [
  // ---------- TATLI ----------
  {
    a: 2, category: 'Tatlı Tarifleri', title: 'Ev Baklavası', min: 120, srv: 12,
    desc: 'Kat kat yufka, bol Antep fıstığı ve tam kıvamında şerbetiyle bayram sofralarının yıldızı.',
    ing: ['40 yaprak baklavalık yufka', '250 g tereyağı', '2 su bardağı dövülmüş Antep fıstığı', '3 su bardağı toz şeker', '2,5 su bardağı su', 'Yarım limonun suyu'],
    steps: ['Şekerle suyu kaynatın, 10 dakika pişirip limonu ekleyin ve soğumaya bırakın.', 'Tereyağını eritin, köpüğünü alın.', 'Tepsiyi yağlayıp 20 yaprak yufkayı her katı yağlayarak serin.', 'Fıstığı serpin, kalan yufkaları da yağlayarak üstüne dizin.', 'Baklava dilimi şeklinde kesip kalan yağı gezdirin.', '170°C fırında 50–60 dakika altın rengi olana dek pişirin.', 'Sıcak baklavaya soğuk şerbeti dökün, en az 4 saat dinlendirin.'],
    photos: [img('f/f1/%C5%9E%C3%B6biyet_Baklava.jpg/960px-%C5%9E%C3%B6biyet_Baklava.jpg'), img('9/90/Turkish_Baklava_delight.jpg/960px-Turkish_Baklava_delight.jpg')],
  },
  {
    a: 3, category: 'Tatlı Tarifleri', title: 'Fırın Sütlaç', min: 60, srv: 6,
    desc: 'Üstü fırında kızarmış, kıvamlı ve hafif tarçınlı klasik muhallebici sütlacı.',
    ing: ['1 litre süt', 'Yarım su bardağı pirinç', '1 su bardağı şeker', '2 yemek kaşığı pirinç unu', '1 paket vanilya', 'Tarçın (isteğe göre)'],
    steps: ['Pirinci 1 su bardağı suyla yumuşayana kadar haşlayın.', 'Sütü ekleyip kaynayınca şekeri ilave edin.', 'Pirinç ununu biraz sütle açıp karışıma ekleyin, 10 dakika karıştırarak pişirin.', 'Vanilyayı ekleyip fırın kaplarına paylaştırın.', 'Kapları su dolu tepsiye dizip fırının üst ızgarasında üstleri kızarana dek pişirin.', 'Soğuyunca buzdolabında dinlendirip servis edin.'],
    photos: [img('8/87/Turkish_rice_pudding_%28s%C3%BCtla%C3%A7%29.jpg/960px-Turkish_rice_pudding_%28s%C3%BCtla%C3%A7%29.jpg'), img('a/a3/Turkish_s%C3%BCtla%C3%A7_-_1.jpg/960px-Turkish_s%C3%BCtla%C3%A7_-_1.jpg')],
  },
  {
    a: 3, category: 'Tatlı Tarifleri', title: 'Künefe', min: 40, srv: 4,
    desc: 'Tel kadayıfın arasında uzayan tuzsuz peynir, üstünde sıcak şerbet ve fıstık.',
    ing: ['250 g tel kadayıf', '150 g tereyağı', '200 g tuzsuz künefe peyniri', '1,5 su bardağı şeker', '1,5 su bardağı su', 'Birkaç damla limon suyu', 'Toz Antep fıstığı'],
    steps: ['Şeker ve suyu 10 dakika kaynatıp limonu ekleyin.', 'Kadayıfı ince ince kıyıp eritilmiş tereyağıyla iyice ovun.', 'Kadayıfın yarısını künefe tabağına bastırarak yayın.', 'Peyniri dilimleyip dizin, kalan kadayıfla kapatın.', 'Altı kızarınca ters çevirip diğer yüzünü de kızartın.', 'Sıcak künefeye şerbeti gezdirip fıstıkla servis edin.'],
    photos: [img('9/9b/K%C3%BCnefe_20230904.jpg/960px-K%C3%BCnefe_20230904.jpg'), img('2/2f/20250206_K%C3%BCnefe_in_Tarsus.jpg/960px-20250206_K%C3%BCnefe_in_Tarsus.jpg')],
  },
  {
    a: 1, category: 'Tatlı Tarifleri', title: 'Limonlu Revani', min: 55, srv: 12,
    desc: 'İrmikli, yumuşacık, limon kabuğu kokulu şerbetli kek.',
    ing: ['4 yumurta', '1 su bardağı şeker', '1 su bardağı irmik', '1 su bardağı un', '1 su bardağı yoğurt', '1 paket kabartma tozu', '1 limonun rendesi', 'Şerbet için: 3 su bardağı şeker, 3,5 su bardağı su'],
    steps: ['Şerbeti kaynatıp soğumaya bırakın.', 'Yumurta ve şekeri köpük gibi olana dek çırpın.', 'Yoğurt ve limon rendesini ekleyin.', 'İrmik, un ve kabartma tozunu ekleyip karıştırın.', 'Yağlanmış tepside 180°C fırında 30 dakika pişirin.', 'Sıcak revaniye soğuk şerbeti dökün, dilimleyip servis edin.'],
    photos: [img('1/14/Revani_with_lemon_zest.jpg/960px-Revani_with_lemon_zest.jpg')],
  },

  // ---------- YEMEK ----------
  {
    a: 1, category: 'Yemek Tarifleri', title: 'Karnıyarık', min: 75, srv: 4,
    desc: 'Kızarmış patlıcanların içinde soğanlı, domatesli kıyma harcı.',
    ing: ['6 adet bostan patlıcan', '250 g dana kıyma', '2 kuru soğan', '2 sivri biber', '2 domates', '2 diş sarımsak', '1 yemek kaşığı domates salçası', 'Sıvı yağ, tuz, karabiber'],
    steps: ['Patlıcanları alacalı soyup tuzlu suda 20 dakika bekletin.', 'Kurulayıp kızgın yağda her yüzünü kızartın.', 'Soğan ve biberi kavurun, kıymayı ekleyip suyunu çekene dek pişirin.', 'Sarımsak, domates ve baharatları ekleyin.', 'Patlıcanların ortasını yarıp harcı doldurun.', 'Salçalı sıcak suyu tepsiye ekleyip 180°C fırında 25 dakika pişirin.'],
    photos: [img('8/87/Karn%C4%B1yar%C4%B1k.JPG/960px-Karn%C4%B1yar%C4%B1k.JPG'), img('f/f1/Karniyarik_at_Ankara.jpg/960px-Karniyarik_at_Ankara.jpg')],
  },
  {
    a: 2, category: 'Yemek Tarifleri', title: 'Kayseri Mantısı', min: 120, srv: 6,
    desc: 'Minik bohçalar, sarımsaklı yoğurt ve tereyağında kızdırılmış pul biber.',
    ing: ['3 su bardağı un', '1 yumurta', '1 çay bardağı su', '250 g kıyma', '1 rendelenmiş soğan', '500 g yoğurt', '2 diş sarımsak', '50 g tereyağı', 'Pul biber, kuru nane, tuz'],
    steps: ['Un, yumurta, su ve tuzla sert bir hamur yoğurup 30 dakika dinlendirin.', 'Kıyma, soğan, tuz ve karabiberi yoğurun.', 'Hamuru ince açıp küçük kareler kesin.', 'Her kareye nohut kadar iç koyup köşelerini birleştirerek kapatın.', 'Tuzlu kaynar suda 10–12 dakika haşlayın.', 'Üzerine sarımsaklı yoğurt ve biberli tereyağı gezdirin.'],
    photos: [img('1/10/Mant%C4%B1.jpg/960px-Mant%C4%B1.jpg'), img('c/cd/Manti_-_oval_plate.jpg/960px-Manti_-_oval_plate.jpg'), img('d/d0/Manti_preparation_in_Turkey.jpg/960px-Manti_preparation_in_Turkey.jpg')],
  },
  {
    a: 2, category: 'Yemek Tarifleri', title: 'Hünkâr Beğendi', min: 90, srv: 4,
    desc: 'Közlenmiş patlıcan beğendi üzerinde lokum gibi kuzu yahni.',
    ing: ['500 g kuşbaşı kuzu eti', '2 soğan', '2 domates', '1 yemek kaşığı salça', '4 patlıcan', '2 yemek kaşığı tereyağı', '2 yemek kaşığı un', '1,5 su bardağı süt', '50 g kaşar'],
    steps: ['Eti suyunu çekene dek kavurup soğanı ekleyin.', 'Salça ve domatesi ekleyip sıcak suyla eti yumuşayana kadar pişirin.', 'Patlıcanları közleyip kabuklarını soyun ve doğrayın.', 'Tereyağında unu kavurun, sütü ekleyip beşamel yapın.', 'Patlıcan ve kaşarı ekleyip beğendiyi pürüzsüz kıvama getirin.', 'Tabağa beğendiyi yayıp ortasına yahniyi koyun.'],
    photos: [img('e/e9/H%C3%BCnkarbe%C4%9Fendi.jpg/960px-H%C3%BCnkarbe%C4%9Fendi.jpg'), img('4/4f/Hunkarbegendi.jpg/960px-Hunkarbegendi.jpg')],
  },
  {
    a: 1, category: 'Yemek Tarifleri', title: 'İmam Bayıldı', min: 70, srv: 4,
    desc: 'Bol zeytinyağlı, soğan ve domatesle doldurulmuş soğuk patlıcan yemeği.',
    ing: ['4 patlıcan', '3 soğan', '4 diş sarımsak', '2 domates', '2 sivri biber', 'Yarım demet maydanoz', '1 çay bardağı zeytinyağı', '1 tatlı kaşığı şeker, tuz'],
    steps: ['Patlıcanları alacalı soyup tuzlu suda bekletin, kurulayıp hafifçe kızartın.', 'Soğanları piyazlık doğrayıp zeytinyağında sarımsakla öldürün.', 'Domates, biber, şeker ve tuzu ekleyip 5 dakika pişirin.', 'Maydanozu ekleyip harcı hazırlayın.', 'Patlıcanları yarıp harçla doldurun, üstüne domates ve biber dilimi koyun.', 'Az su ekleyip kısık ateşte 35 dakika pişirin; ılık ya da soğuk servis edin.'],
    photos: [img('7/7b/%C4%B0mam_bay%C4%B1ld%C4%B1_AvL.JPG/960px-%C4%B0mam_bay%C4%B1ld%C4%B1_AvL.JPG'), img('1/12/%C4%B0mambay%C4%B1ld%C4%B1_2.jpg/960px-%C4%B0mambay%C4%B1ld%C4%B1_2.jpg')],
  },

  // ---------- MEZE ----------
  {
    a: 1, category: 'Meze Tarifleri', title: 'Haydari', min: 10, srv: 4,
    desc: 'Süzme yoğurt, beyaz peynir, sarımsak ve dereotuyla rakı sofrasının vazgeçilmezi.',
    ing: ['2 su bardağı süzme yoğurt', '100 g beyaz peynir', '2 diş sarımsak', 'Yarım demet dereotu', '1 tatlı kaşığı kuru nane', '2 yemek kaşığı zeytinyağı'],
    steps: ['Beyaz peyniri çatalla ezin.', 'Yoğurt, ezilmiş sarımsak ve ince kıyılmış dereotunu ekleyin.', 'Kuru naneyi ekleyip iyice karıştırın.', 'Servis tabağına alıp üzerine zeytinyağı gezdirin.'],
    photos: [img('1/16/Haydari_%28meze%29.jpg/960px-Haydari_%28meze%29.jpg'), img('e/ea/Haydari_in_a_square_plate.jpg/960px-Haydari_in_a_square_plate.jpg')],
  },
  {
    a: 2, category: 'Meze Tarifleri', title: 'Acılı Ezme', min: 20, srv: 4,
    desc: 'Bıçakla ince ince kıyılmış domates, biber ve nar ekşili kebapçı ezmesi.',
    ing: ['3 domates', '2 sivri biber', '1 kırmızı kapya biber', '1 küçük soğan', 'Yarım demet maydanoz', '1 yemek kaşığı biber salçası', '2 yemek kaşığı nar ekşisi', '3 yemek kaşığı zeytinyağı', 'Pul biber, sumak, tuz'],
    steps: ['Domatesleri kabuklarını soyup çekirdeklerini alın.', 'Tüm sebzeleri ve maydanozu zırhla ya da keskin bıçakla çok ince kıyın.', 'Fazla suyunu süzün.', 'Salça, nar ekşisi, zeytinyağı ve baharatları ekleyip karıştırın.', 'Buzdolabında 15 dakika dinlendirip servis edin.'],
    photos: [img('f/fa/Ac%C4%B1l%C4%B1_Ezme.jpg/960px-Ac%C4%B1l%C4%B1_Ezme.jpg'), img('3/37/Ezme_plate.jpg/960px-Ezme_plate.jpg')],
  },
  {
    a: 3, category: 'Meze Tarifleri', title: 'Tahinli Humus', min: 25, srv: 6,
    desc: 'Pürüzsüz nohut ezmesi; tahin, limon ve kızdırılmış tereyağlı pul biberle.',
    ing: ['2 su bardağı haşlanmış nohut', '4 yemek kaşığı tahin', '1 limonun suyu', '2 diş sarımsak', '1 tatlı kaşığı kimyon', '3 yemek kaşığı zeytinyağı', 'Buzlu su, tuz'],
    steps: ['Nohutların kabuklarını mümkün olduğunca ayıklayın.', 'Nohut, tahin, limon, sarımsak ve kimyonu robottan geçirin.', 'Buzlu suyu azar azar ekleyerek kremamsı kıvam elde edin.', 'Tabağa yayıp ortasına zeytinyağı ve pul biber gezdirin.'],
    photos: [img('9/90/Homemade_hummus_and_pita_03.jpg/960px-Homemade_hummus_and_pita_03.jpg')],
  },
  {
    a: 1, category: 'Meze Tarifleri', title: 'Patlıcan Şakşuka', min: 45, srv: 4,
    desc: 'Kızarmış patlıcan, biber ve domates sosu; yanında sarımsaklı yoğurtla.',
    ing: ['3 patlıcan', '3 sivri biber', '1 kabak (isteğe göre)', '3 domates', '2 diş sarımsak', '1 yemek kaşığı salça', 'Kızartmak için sıvı yağ', 'Tuz, şeker'],
    steps: ['Patlıcanları küp doğrayıp tuzlu suda bekletin, kurulayıp kızartın.', 'Biberleri de kızartıp kağıt havluya alın.', 'Rendelenmiş domates, salça ve sarımsakla koyu bir sos pişirin.', 'Kızarmış sebzeleri sosa ekleyip harmanlayın.', 'Soğuk olarak, isterseniz sarımsaklı yoğurtla servis edin.'],
    photos: [img('e/e1/Turkish_shakshuka_%28%C5%9Eak%C5%9Fuka%29.jpg/960px-Turkish_shakshuka_%28%C5%9Eak%C5%9Fuka%29.jpg'), img('2/2b/Eggplant_and_green_pepper_%C5%9Fak%C5%9Fuka_%28shakshuka%29.jpg/960px-Eggplant_and_green_pepper_%C5%9Fak%C5%9Fuka_%28shakshuka%29.jpg')],
  },

  // ---------- İÇECEK ----------
  {
    a: 1, category: 'İçecek Tarifleri', title: 'Köpüklü Naneli Ayran', min: 5, srv: 2,
    desc: 'Bol köpüklü, nane ferahlığında serinletici yaz içeceği.',
    ing: ['1 su bardağı yoğurt', '1,5 su bardağı soğuk su', 'Bir tutam tuz', 'Birkaç yaprak taze nane', 'Buz'],
    steps: ['Yoğurt, su ve tuzu blender kabına alın.', 'Naneyi ekleyip 30 saniye yüksek devirde çırpın.', 'Köpüğü bol olacak şekilde buzlu bardaklara paylaştırın.'],
    photos: [img('3/30/Naneli_ayran_-_Dara.jpg/960px-Naneli_ayran_-_Dara.jpg'), img('5/5c/Ayran_in_a_beer_glass.jpg/960px-Ayran_in_a_beer_glass.jpg')],
  },
  {
    a: 2, category: 'İçecek Tarifleri', title: 'Türk Kahvesi', min: 7, srv: 1,
    desc: 'Cezvede, kısık ateşte bol köpüklü pişirilen geleneksel kahve.',
    ing: ['1 kahve fincanı soğuk su', '1 tepeleme tatlı kaşığı Türk kahvesi', 'İsteğe göre 1 tatlı kaşığı şeker'],
    steps: ['Suyu fincanla ölçüp cezveye koyun.', 'Kahve ve şekeri ekleyip topaklanmayana dek karıştırın.', 'Kısık ateşte, karıştırmadan, köpük kabarana kadar ısıtın.', 'Köpüğün bir kısmını fincana alın.', 'Kahveyi bir taşım daha kaynatıp fincana yavaşça dökün; yanında su ve lokumla servis edin.'],
    photos: [img('5/51/Turkish_Coffee_with_Crema.jpg/960px-Turkish_Coffee_with_Crema.jpg'), img('5/56/Turkish_coffee_in_Istanbul.jpg/960px-Turkish_coffee_in_Istanbul.jpg')],
  },
  {
    a: 3, category: 'İçecek Tarifleri', title: 'Tarçınlı Sahlep', min: 15, srv: 4,
    desc: 'Kış akşamlarının sıcacık, kıvamlı ve tarçın kokulu içeceği.',
    ing: ['1 litre süt', '2 yemek kaşığı toz sahlep', '4 yemek kaşığı şeker', 'Tarçın', 'İsteğe göre dövülmüş fındık'],
    steps: ['Sahlep ve şekeri bir çay bardağı soğuk sütle pürüzsüz açın.', 'Kalan sütü tencereye alıp ılıtın.', 'Sahlepli karışımı ekleyip sürekli karıştırarak kaynatın.', 'Kıvamlanınca 3–4 dakika daha pişirin.', 'Fincanlara alıp üzerine tarçın ve fındık serpin.'],
    photos: [img('7/7e/Sahlep%2C_a_winter_drink_from_Turkey.jpg/960px-Sahlep%2C_a_winter_drink_from_Turkey.jpg'), img('8/88/Sahlep_in_Kad%C4%B1k%C3%B6y.jpg/960px-Sahlep_in_Kad%C4%B1k%C3%B6y.jpg')],
  },
  {
    a: 2, category: 'İçecek Tarifleri', title: 'Ev Yapımı Şalgam', min: 30, srv: 10,
    desc: 'Mor havuç ve bulgur ekşisiyle fermente edilen Adana usulü şalgam suyu (10 gün mayalanır).',
    ing: ['1 kg mor havuç', '1 küçük şalgam turpu', '1 su bardağı bulgur', '2 yemek kaşığı kaya tuzu', '1 yemek kaşığı pul biber (acılı için)', '3 litre içme suyu'],
    steps: ['Bulguru bir bez torbaya koyup 1 litre ılık suda bir gece bekletin.', 'Havuçları ve turpu yıkayıp iri doğrayın, büyük bir kavanoza alın.', 'Bulgur suyunu, tuzu ve kalan suyu ekleyin.', 'Kavanozun ağzını tülbentle kapatıp oda sıcaklığında 7–10 gün mayalandırın.', 'Süzüp şişelere doldurun ve buzdolabında saklayın.'],
    photos: [img('f/fb/Salgam_suyu.jpg/960px-Salgam_suyu.jpg'), img('5/52/%C5%9Ealgam_suyu_in_market.jpg/960px-%C5%9Ealgam_suyu_in_market.jpg')],
  },

  // ---------- ÇORBA ----------
  {
    a: 1, category: 'Çorba Tarifleri', title: 'Lokanta Usulü Mercimek Çorbası', min: 40, srv: 6,
    desc: 'Kırmızı mercimek, havuç ve patatesle kadife kıvamında; üstünde naneli tereyağı.',
    ing: ['1,5 su bardağı kırmızı mercimek', '1 soğan', '1 havuç', '1 patates', '1 yemek kaşığı un', '2 yemek kaşığı tereyağı', '7 su bardağı sıcak su veya et suyu', 'Kimyon, kuru nane, pul biber, tuz'],
    steps: ['Soğanı tereyağında kavurun, unu ekleyip kokusu çıkana dek çevirin.', 'Havuç ve patatesi ekleyip birkaç dakika kavurun.', 'Yıkanmış mercimek ve sıcak suyu ekleyin.', 'Mercimekler dağılana kadar 25 dakika pişirin.', 'Blenderdan geçirip tuz ve kimyonu ekleyin.', 'Naneli, pul biberli tereyağı ve limonla servis edin.'],
    photos: [img('5/54/Mercimek_%C3%A7orbas%C4%B1_in_Ankara.jpg/960px-Mercimek_%C3%A7orbas%C4%B1_in_Ankara.jpg'), img('6/65/Mercimek_%C3%A7orbasi.jpg/960px-Mercimek_%C3%A7orbasi.jpg')],
  },
  {
    a: 2, category: 'Çorba Tarifleri', title: 'Ezogelin Çorbası', min: 45, srv: 6,
    desc: 'Mercimek, bulgur ve pirinçli; nane ve pul biberle tatlandırılmış Anadolu çorbası.',
    ing: ['1 su bardağı kırmızı mercimek', '2 yemek kaşığı pilavlık bulgur', '2 yemek kaşığı pirinç', '1 soğan', '1 yemek kaşığı domates salçası', '1 yemek kaşığı biber salçası', '2 yemek kaşığı tereyağı', '8 su bardağı sıcak su', 'Kuru nane, pul biber, tuz'],
    steps: ['Soğanı tereyağında pembeleştirin.', 'Salçaları ekleyip kokusu çıkana dek kavurun.', 'Mercimek, bulgur ve pirinci ekleyip sıcak suyu ilave edin.', 'Kısık ateşte bakliyatlar yumuşayana kadar 35 dakika pişirin.', 'Nane, pul biber ve tuzu ekleyip 5 dakika daha kaynatın.'],
    photos: [img('5/52/Ezogelin_soup.jpg/960px-Ezogelin_soup.jpg'), img('a/a0/Ezogelin_soup_in_Ankara.jpg/960px-Ezogelin_soup_in_Ankara.jpg')],
  },
  {
    a: 3, category: 'Çorba Tarifleri', title: 'Yayla Çorbası', min: 35, srv: 6,
    desc: 'Yoğurtlu, pirinçli ve naneli; terbiyesi kesilmeden pişirilen hafif çorba.',
    ing: ['Yarım su bardağı pirinç', '1,5 su bardağı yoğurt', '1 yumurta sarısı', '1 yemek kaşığı un', '6 su bardağı su veya tavuk suyu', '2 yemek kaşığı tereyağı', '1 yemek kaşığı kuru nane', 'Tuz'],
    steps: ['Pirinci suda yumuşayana kadar haşlayın.', 'Yoğurt, yumurta sarısı ve unu bir kapta çırpın.', 'Çorbadan birkaç kepçe alıp terbiyeye ekleyerek ılıştırın.', 'Terbiyeyi tencereye ekleyip sürekli karıştırarak kaynatın.', 'Tereyağında naneyi kızdırıp çorbanın üzerine gezdirin.'],
    photos: [img('9/96/Yayla_%C3%A7orbas%C4%B1.jpg/960px-Yayla_%C3%A7orbas%C4%B1.jpg'), img('e/e6/Yayla_soup_%28Turkish_cuisine%29.jpg/960px-Yayla_soup_%28Turkish_cuisine%29.jpg')],
  },
  {
    a: 1, category: 'Çorba Tarifleri', title: 'Tarhana Çorbası', min: 25, srv: 4,
    desc: 'Ev tarhanası, domates salçası ve tereyağıyla kış günlerinin şifalı çorbası.',
    ing: ['4 yemek kaşığı ev tarhanası', '1 yemek kaşığı domates salçası', '2 yemek kaşığı tereyağı', '5 su bardağı su veya et suyu', '1 tatlı kaşığı kuru nane', 'Tuz, pul biber'],
    steps: ['Tarhanayı 1 su bardağı soğuk suda 10 dakika bekletip açın.', 'Tereyağında salçayı kavurun.', 'Kalan suyu ekleyip kaynayınca açılmış tarhanayı yavaşça ilave edin.', 'Topaklanmaması için karıştırarak 10 dakika pişirin.', 'Nane ve pul biberi ekleyip sıcak servis edin.'],
    photos: [img('1/1c/RK_1905_1680846_Tarhana-Suppe.jpg/960px-RK_1905_1680846_Tarhana-Suppe.jpg'), img('5/5e/Two_kinds_of_tarhana.JPG/960px-Two_kinds_of_tarhana.JPG')],
  },
];

// ---------- SQL üretimi ----------
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (xs) => `array[${xs.map(q).join(', ')}]::text[]`;

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('recipes.mjs')) {
  const out = [];
  out.push('-- Örnek veri: 3 örnek şef + 20 tarif. Bu kullanıcıların şifresi yoktur, giriş yapılamaz.');
  for (const a of authors) {
    out.push(`insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, phone_change, phone_change_token, reauthentication_token, is_sso_user, is_anonymous)
values (${q(a.id)}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${q(a.username + '@ornek.tarifdefteri.invalid')}, '', '{"provider":"email","providers":["email"]}', ${q(JSON.stringify({ username: a.username, full_name: a.name }))}, now(), now(), '', '', '', '', '', '', '', '', false, false)
on conflict (id) do nothing;`);
  }
  out.push(`update public.profiles set notebook_is_public = true where id in (${authors.map((a) => q(a.id)).join(', ')});`);
  recipes.forEach((r, i) => {
    const author = authors[r.a - 1].id;
    const days = recipes.length - i;
    out.push(`insert into public.recipes (author_id, title, description, ingredients, steps, prep_minutes, servings, category, photo_path, photo_paths, is_public, created_at)
values (${q(author)}, ${q(r.title)}, ${q(r.desc)}, ${arr(r.ing)}, ${arr(r.steps)}, ${r.min}, ${r.srv}, ${q(r.category)}, ${q(r.photos[0])}, ${arr(r.photos)}, true, now() - interval '${days * 13} hours');`);
  });
  // Örnek şefler birbirinin tariflerini beğenip defterlerine eklesin (beğeni sayıları dolu görünsün)
  out.push(`insert into public.likes (user_id, recipe_id)
select a.id, r.id from public.recipes r
cross join (values ${authors.map((a) => `(${q(a.id)}::uuid)`).join(', ')}) as a(id)
where r.author_id in (${authors.map((a) => q(a.id)).join(', ')})
  and a.id <> r.author_id
  and (abs(hashtext(r.title || a.id::text)) % 3) <> 0
on conflict do nothing;`);
  out.push(`insert into public.notebook_entries (user_id, recipe_id)
select user_id, recipe_id from public.likes
where user_id in (${authors.map((a) => q(a.id)).join(', ')})
union
select author_id, id from public.recipes where author_id in (${authors.map((a) => q(a.id)).join(', ')})
on conflict do nothing;`);
  out.push(`-- Örnek anket
do $$
declare pid uuid;
begin
  if not exists (select 1 from public.polls where author_id = ${q(authors[0].id)}) then
    insert into public.polls (author_id, question) values (${q(authors[0].id)}, 'Kış akşamlarının en iyi çorbası hangisi?') returning id into pid;
    insert into public.poll_options (poll_id, label, position) values
      (pid, 'Mercimek', 0), (pid, 'Ezogelin', 1), (pid, 'Tarhana', 2), (pid, 'Yayla', 3);
    insert into public.poll_votes (poll_id, user_id, option_id)
      select pid, ${q(authors[1].id)}::uuid, id from public.poll_options where poll_id = pid and position = 0;
    insert into public.poll_votes (poll_id, user_id, option_id)
      select pid, ${q(authors[2].id)}::uuid, id from public.poll_options where poll_id = pid and position = 2;
  end if;
end $$;`);
  console.log(out.join('\n\n'));
}
