// The Turkish interface. One text per line:   English :: Türkçe
// Words of the game stay English: Period, Event, Scene, Lens, Focus, Legacy, Palette, Push, Light, Dark. So do the names of the views.
// {0} and {1} stand for names and numbers, in any order. "file.jsx:Text" counts in one file only, "loc:Text" is for words stored in the game.
const LINES = `
# Genel düğmeler ve kısa sözler
Cancel :: Vazgeç
Close :: Kapat
Save :: Kaydet
Edit :: Düzenle
Delete :: Sil
Delete? :: Silinsin mi?
Delete it? :: Silinsin mi?
Remove :: Kaldır
Remove? :: Kaldırılsın mı?
Add :: Ekle
Undo :: Geri al
Redo :: Yinele
Done :: Tamam
Back :: Geri
Next :: Sonraki
Previous :: Önceki
Open :: Aç
Opening :: Açılıyor
Copy :: Kopyala
Copied. :: Kopyalandı.
Hide :: Gizle
Show :: Göster
Skip :: Atla
Send :: Gönder
Yes :: Evet
No :: Hayır
All :: Tümü
Everything :: Hepsi
Empty :: Boş
Loading :: Yükleniyor
Name :: İsim
Your name :: İsmin
Color :: Renk
Color {0} :: Renk {0}
Colour {0} :: Renk {0}
Untitled :: Adsız
untitled :: adsız
Someone :: Biri
You :: Sen
Optional. :: İsteğe bağlı.
Change :: Değiştir
Create :: Oluştur
Rename :: Yeniden adlandır
Rename {0} :: Yeniden adlandır: {0}
Move up :: Yukarı taşı
Move {0} up :: Yukarı taşı: {0}
Remove {0} :: Kaldır: {0}
Edit {0} :: Düzenle: {0}
Delete {0}? :: {0} silinsin mi?
Settings :: Ayarlar
Language :: Dil
Only for you. The words of the game, such as Period, Lens and Push, stay the same for everybody, and so does everything you write. :: Yalnızca senin için. Period, Lens ve Push gibi oyun terimleri herkeste aynı kalır, yazdıkların da hiç değişmez.
Zoom in :: Yakınlaştır
Zoom out :: Uzaklaştır
Zoom :: Yakınlaştırma
Selected {0} :: Seçili {0}
{0} of {1} :: {0} / {1}
solo history :: solo tarih
page :: sayfa
card :: kart
word :: kelime
words :: kelime
other thing :: başka şey
shared table :: ortak masa

# Ana sayfa
A Fractal Role-Playing Game of Epic Histories :: Destansı Tarihlerin Fraktal Rol Yapma Oyunu
Switch theme :: Temayı değiştir
Light theme :: Açık tema
Dark theme :: Koyu tema
Play solo :: Tek başına oyna
Dice, an oracle and a journal instead of a table. Saved in this browser. :: Masa yerine zarlar, bir Oracle ve bir günlük. Bu tarayıcıda saklanır.
Open a shared table :: Ortak masa aç
Invite friends with a link. Everyone sees the same canvas live. :: Arkadaşlarını linkle davet et. Herkes aynı Canvas'ı canlı görür.
Join a table :: Masaya katıl
Got a code? Enter it here. With a link you are already on your way. :: Kodun mu var? Buraya gir. Linkin varsa ona tıklaman yeterli.
Shared tables :: Ortak masalar
Shared table :: Ortak masa
A new history :: Yeni bir tarih
You are the host :: Host sensin
Watching :: İzliyorsun
main.jsx:Playing :: Oynuyorsun
{0}, last opened {1} :: {0}, son açılış {1}
Take off this list :: Listeden kaldır
Take this table off your list? :: Bu masa listenden kaldırılsın mı?
You keep your seat. To open the table again you need its current invite link. :: Yerin sende kalır. Masayı yeniden açmak için güncel davet linki gerekir.
Take it off :: Kaldır
Solo histories :: Solo tarihler
Solo :: Solo
Untitled history :: Adsız tarih
{0} Periods, {1} Events, {2} Scenes. Last played {3} :: {0} Period, {1} Event, {2} Scene. Son oynama {3}
Delete this history :: Bu tarihi sil
Delete this history? :: Bu tarih silinsin mi?
It is erased from this browser. Its backups stay until you delete them too. :: Bu tarayıcıdan silinir. Yedekleri, sen onları da silene kadar kalır.
None yet. Start one above, or open a file you exported earlier. :: Henüz yok. Yukarıdan yeni bir tane başlat ya da daha önce dışa aktardığın bir dosyayı aç.
Open a file :: Dosya aç
Move to another computer :: Başka bilgisayara taşın
The transfer file takes everything on this device with you, your seats and host rights included. On the other computer choose Open a file. :: Taşıma dosyası bu cihazdaki her şeyi, masalardaki yerlerin ve host hakların dahil, yanında götürür. Diğer bilgisayarda Dosya aç'ı seç.
Make a transfer file :: Taşıma dosyası oluştur
Microscope is by Ben Robbins, Lame Mage Productions. This is a home-made table, not an official product. :: Microscope, Ben Robbins'in oyunudur (Lame Mage Productions). Bu ev yapımı bir masa, resmî bir ürün değil.
New solo history :: Yeni solo tarih
New shared table :: Yeni ortak masa
This is what the others see. :: Diğerleri bunu görür.
Start :: Başlat
setup.jsx:Start :: Başlangıç
loc:start :: başlangıç
loc:end :: son
Open the table :: Masayı aç
Table code or invite link :: Masa kodu veya davet linki
Join :: Katıl
Shared tables need a one-time setup :: Ortak masalar için bir kerelik kurulum gerekiyor
To play together this page needs its own free Firebase project. SETUP.md walks you through it. :: Birlikte oynamak için bu sayfanın kendi ücretsiz Firebase projesi olmalı. SETUP.md adım adım anlatıyor.
Solo play works right now without it. :: Tek başına oynamak onsuz da hemen çalışır.
This file was not made by this app. :: Bu dosya bu uygulamadan çıkmamış.
Become this player here? :: Bu cihazda bu oyuncu olunsun mu?
This device stops being the player it is now. If you play at other tables from here, write down the current recovery code first. :: Bu cihaz şu anki oyuncu olmaktan çıkar. Buradan başka masalarda oynuyorsan önce şu anki kurtarma kodunu not al.
Switch player :: Oyuncuyu değiştir
Make a new recovery code? :: Yeni kurtarma kodu oluşturulsun mu?
The old code stops working on every device. Do this if somebody else saw it. :: Eski kod hiçbir cihazda çalışmaz. Kodu başkası gördüyse bunu yap.
Make a new code :: Yeni kod oluştur
New code ready. Write it down. :: Yeni kod hazır. Bir yere not al.
Your player key :: Oyuncu anahtarın
Your seats at shared tables belong to this device. With the recovery code you can sit in the same seats on another device, or after your browser data is gone. Keep it to yourself: whoever has it is you. :: Ortak masalardaki yerlerin bu cihaza ait. Kurtarma koduyla başka bir cihazda ya da tarayıcı verilerin silindikten sonra aynı yerlere oturabilirsin. Kimseyle paylaşma: kod kimdeyse o kişi sen olur.
Select the code and copy it by hand. :: Kodu seçip elle kopyala.
Someone saw it? :: Biri mi gördü?
Show recovery code :: Kurtarma kodunu göster
You get one when you open or join your first shared table. :: İlk ortak masanı açtığında ya da birine katıldığında bir tane alırsın.
Recovery code :: Kurtarma kodu
Use this code :: Bu kodu kullan
I have a recovery code :: Kurtarma kodum var
You cannot come in with this link :: Bu linkle giremezsin
Back to all histories :: Tüm tarihlere dön
Opening the invitation :: Davet açılıyor
Setting the table :: Masa hazırlanıyor
There is no history here :: Burada bir tarih yok
Could not open this table :: Bu masa açılamadı
Solo histories stay in the browser they were made in. Export the file there and open it here. :: Solo tarihler oluşturuldukları tarayıcıda kalır. Orada dosya olarak dışa aktarıp burada aç.
Check the code. The host may have deleted it. :: Kodu kontrol et. Host masayı silmiş olabilir.

# Dosyalar
Export :: Dışa aktar
Game file :: Oyun dosyası
Collecting everything :: Her şey toplanıyor
This history with its worldbuilding, images and list of changes. Safe to share: no player keys, no invitation. Opening it makes a separate copy. :: Bu tarih; worldbuilding sayfaları, görselleri ve değişiklik listesiyle birlikte. Paylaşmak güvenli: içinde oyuncu anahtarı ya da davet yok. Açınca ayrı bir kopya oluşur.
Readable text :: Okunabilir metin
The history from start to end, as Markdown. :: Tarihin baştan sona hâli, Markdown olarak.
Print or save as PDF :: Yazdır veya PDF olarak kaydet
A clean page of the whole history. :: Bütün tarihin sade bir sayfası.
Moving to another computer? The transfer file on the home page takes everything at once. :: Başka bilgisayara mı geçiyorsun? Ana sayfadaki taşıma dosyası her şeyi tek seferde götürür.
Open a game file :: Oyun dosyası aç
{0}, {1}, {2}, {3}. This makes a separate copy. The game it came from does not change. :: {0}, {1}, {2}, {3}. Bu, ayrı bir kopya oluşturur. Geldiği oyun değişmez.
Open it :: Nasıl açılsın
Alone :: Tek başıma
As a new shared table :: Yeni ortak masa olarak
Who were you? :: Sen hangisiydin?
Somebody new :: Yeni biri
Friends join with the new invitation and take new seats. Old cards keep the names of the people who made them. :: Arkadaşların yeni davetle katılıp yeni yerlere oturur. Eski kartlarda onları yazanların adı kalır.
Open the copy :: Kopyayı aç
Transfer file saved. Keep it to yourself. :: Taşıma dosyası kaydedildi. Kimseyle paylaşma.
Do not share this file with anyone. :: Bu dosyayı kimseyle paylaşma.
{0} Whoever opens it becomes you: your seats, your host rights and your private notes at every shared table. :: {0} Onu açan kişi sen olur: bütün ortak masalardaki yerlerin, host hakların ve özel notların onun olur.
It holds {0}all solo histories on this device, their images and lists of changes, and texts you did not save yet. Shared tables themselves stay online. :: İçinde {0}bu cihazdaki bütün solo tarihler, görselleri, değişiklik listeleri ve henüz kaydetmediğin metinler var. Ortak masaların kendisi çevrimiçi kalır.
your player key, your list of tables, :: oyuncu anahtarın, masa listen,
Password for the file :: Dosya için şifre
Optional, but wise if it travels by mail or a cloud drive. It cannot be recovered. :: İsteğe bağlı, ama dosya e-postayla ya da bulut üzerinden gidecekse iyi olur. Unutulursa kurtarılamaz.
The same password again :: Aynı şifre bir daha
The two passwords differ. :: İki şifre aynı değil.
Save the file :: Dosyayı kaydet
That password does not open this file. :: Bu şifre bu dosyayı açmıyor.
Solo histories are in. This page has no shared tables set up. :: Solo tarihler alındı. Bu sayfada ortak masalar kurulu değil.
Solo histories are in, but not your seats: {0} Open the file again once that is solved. :: Solo tarihler alındı ama yerlerin alınamadı: {0} Bu çözülünce dosyayı yeniden aç.
Open a transfer file :: Taşıma dosyası aç
Password of the file :: Dosyanın şifresi
It brings {0}{1}. Nothing on this device is overwritten. :: Getirdikleri: {0}{1}. Bu cihazdaki hiçbir şeyin üzerine yazılmaz.
and the player{0} with {1} :: ve oyuncu{0}, {1} ile
This device already is another player. Write down its recovery code first if you still need its seats. :: Bu cihaz zaten başka bir oyuncu. Onun yerleri hâlâ gerekiyorsa önce kurtarma kodunu not al.
Become the player in the file :: Dosyadaki oyuncu ol
Bringing it in :: Alınıyor
Bring everything in :: Her şeyi al

# Yedekler
Backups :: Yedekler
Made by themselves while you play: every ten minutes when something changed, and when a session ends. They stay on this device. Opening one makes a separate copy, so the history you have now is never replaced. :: Sen oynarken kendiliğinden oluşur: bir şey değiştiyse on dakikada bir, bir de oturum bitince. Bu cihazda kalır. Birini açınca ayrı bir kopya oluşur, yani şu anki tarihinin yerine geçmez.
Back up now :: Şimdi yedekle
Making a backup :: Yedekleniyor
Backup made. :: Yedek alındı.
There is nothing to back up yet. :: Henüz yedeklenecek bir şey yok.
No backups yet. The first one is made a few minutes after you start playing. :: Henüz yedek yok. İlki oynamaya başladıktan kısa süre sonra oluşur.
This backup could not be read. :: Bu yedek okunamadı.
made by you :: senin aldığın
when the session ended :: oturum bitince
Open a copy :: Kopyasını aç
Save as a file :: Dosya olarak kaydet
Delete this backup :: Bu yedeği sil
Clearing the data of this browser also clears the backups. Save one as a file now and then if the history matters to you. :: Bu tarayıcının verilerini silersen yedekler de silinir. Tarih senin için önemliyse arada bir tanesini dosya olarak kaydet.

# Üst panel
Big picture :: Büyük resim
Not decided yet :: Henüz belli değil
Invite friends :: Arkadaş davet et
About this history :: Bu tarih hakkında
Latest changes :: Son değişiklikler
Rules at a glance :: Kısaca kurallar
Zoom level :: Yakınlık
View :: Görünüm
A Scene is in play :: Bir Scene oynanıyor
Menu :: Menü
All histories :: Tüm tarihler
New since your last visit :: Son gelişinden beri yeni
Search :: Ara

# Sol sütun
Current focus :: Şu anki Focus
Chosen by {0} • Round {1} :: Seçen: {0} • {1}. tur
from here :: buradan
towards here :: buraya doğru
Show everything again :: Hepsini yeniden göster
Show the cards made for this Focus :: Bu Focus'la yazılan kartları göster
It can be changed while a session runs. :: Oturum açıkken değiştirilebilir.
The sentence at the top of the table. :: Masanın en üstünde yazan cümle.
Narrower cards :: Kartları daralt
Back to 100% :: %100'e dön
Wider cards :: Kartları genişlet
The whole history :: Bütün tarih
Back to the cards :: Kartlara dön
See the whole history at once :: Bütün tarihi tek ekranda gör
Setting up :: Kurulum
Not chosen yet :: Henüz seçilmedi
The first Focus comes after setup :: İlk Focus kurulumdan sonra gelir
{0} is the Lens, round {1} :: Lens: {0}, {1}. tur
Fold the Compass :: Compass'ı kapat
Open the Compass :: Compass'ı aç
Palette, Legacies and earlier Focuses :: Palette, Legacy'ler ve geçmiş Focus'lar
COMPASS :: COMPASS
Yes, allowed :: Evet, serbest
No, banned :: Hayır, yasak
Nothing added. :: Eklenen yok.
Nothing banned. :: Yasaklanan yok.
Change the Palette :: Palette'i değiştir
Legacies :: Legacy'ler
Show the cards of this Legacy :: Bu Legacy'nin kartlarını göster
Open its page :: Sayfasını aç
Open the page of {0} :: {0} sayfasını aç
Let go :: Bırakılanlar
The first one is chosen at the end of a Focus. :: İlki bir Focus'un sonunda seçilir.
Focus history :: Geçmiş Focus'lar
Earlier Focuses are kept here. :: Önceki Focus'lar burada durur.
Column :: Sütun
Allow :: Serbest bırak
Ban :: Yasakla
Only change this mid-game if the whole table agrees. :: Oyun ortasında bunu ancak bütün masa anlaşırsa değiştirin.

# Kurulum
Setup :: Kurulum
Setup: {0}{1} :: Kurulum: {0}{1}
Bookends :: Başlangıç ve son
First pass :: İlk tur
Fold setup :: Kurulumu katla
Fold :: Katla
Start without the full first pass? :: İlk tur tamamlanmadan başlansın mı?
{0} did not add a card yet. :: Henüz kart eklemeyenler: {0}.
Start anyway :: Yine de başla
On the card :: Kartın üstünde
How does the history begin? :: Tarih nasıl başlıyor?
How does it end? :: Nasıl bitiyor?
What happens :: Neler oluyor
Setup goes on with the next session. :: Kurulum bir sonraki oturumda sürer.
The table is setting up. :: Masa kurulum yapıyor.
Sum up the whole history in one sentence. Think big, and leave the details for later.{0} :: Bütün tarihi tek cümlede özetle. Büyük düşün, ayrıntıları sonraya bırak.{0}
Decide this one together. :: Buna birlikte karar verin.
An ancient empire rises and falls :: Kadim bir imparatorluk yükselir ve çöker
Other ideas :: Başka fikirler
Give me ideas :: Bana fikir ver
Next: Bookends :: İleri: Başlangıç ve son
Describe the first and the last Period. Everything you play happens between them. Their tones do not have to match. :: İlk ve son Period'u anlat. Oynadığınız her şey bu ikisinin arasında geçer. Tonları aynı olmak zorunda değil.
End :: Son
Next: Palette :: İleri: Palette
Put something in Yes when others would not expect it. Put something in No when they would, and you do not want it. {0} :: Başkalarının beklemeyeceği bir şeyi Evet'e yaz. Bekleyecekleri ama senin istemediğin bir şeyi Hayır'a yaz. {0}
Use it to set your own limits. :: Kendi sınırlarını çizmek için kullan.
Talk it over: everybody should be happy with the list. This is the last thing you decide as a group. :: Birlikte konuşun, liste herkesin içine sinsin. Grup olarak verdiğiniz son karar bu.
# Oturum, oylama, mola, defter ve geniş sayfa
Write on a wide page :: Geniş sayfada yaz
Back to the small panel :: Küçük panele dön
Put it here :: Buraya koy
Your card :: Senin kartın
Your card. Move it with the arrow keys. :: Senin kartın. Ok tuşlarıyla yerini değiştir.
Its place in the history :: Tarihteki yeri
The table still votes on another Scene. :: Masa hâlâ başka bir Scene'i oyluyor.
Publish Scene :: Scene'i yayımla
Notebook :: Defter
Something new in the notebook :: Defterde yeni bir şey var
The table decides on the tone of a Scene :: Masa bir Scene'in tonuna karar veriyor
A Scene was told. Say whether it was Light or Dark. :: Bir Scene anlatıldı. Light mı Dark mı, oyunu ver.
The round is over. Which cards did you like? :: Tur bitti. Hangi kartları sevdin?
A short break after each round :: Her turdan sonra kısa mola
Everybody can give hearts and stars to the cards they liked. :: Herkes sevdiği kartlara kalp ve yıldız verebilir.
Session :: Oturum
Rounds still to play :: Kalan tur sayısı
How many rounds? :: Kaç tur oynanacak?
Leave it empty to play without counting. :: Saymadan oynamak için boş bırak.
One round is one Focus: with {0} players that is {1} turns and a Legacy. :: Bir tur bir Focus demek: {0} oyuncuyla {1} sıra ve bir Legacy.
Last round :: Son tur
round left :: tur kaldı
rounds left :: tur kaldı
{0} rounds left :: {0} tur kaldı
This is the last Focus. Play towards an ending. :: Bu son Focus. Oyunu bir sona doğru götürün.
Session: rounds, or end it :: Oturum: tur sayısı ya da bitirme
Put aside :: Kenara al
Light or Dark? :: Light mı, Dark mı?
{0} told a Scene. Talk about it, then say how it feels to you. :: {0} bir Scene anlattı. Üzerine konuşun, sonra sana nasıl geldiğini söyle.
Not decided yet: {0}{1} :: Henüz seçmeyenler: {0}{1}
It is Light :: Light olsun
It is Dark :: Dark olsun
{0} closes the vote when everybody is ready. :: Herkes hazır olunca {0} oylamayı bitirecek.
What the table gave this card :: Masanın bu karta verdikleri
Stars :: Yıldızlar
{0} of 3 stars :: 3 yıldızdan {0}
You gave :: Verdiğin
Your stars :: Yıldız ver
Give :: Ver
Your stars are on the card. They cannot be changed any more. :: Yıldızların kartta. Artık değiştirilemez.
Round {0} is over: {1} :: {0}. tur bitti: {1}
Give one heart to the card you loved most, and one to three stars to any others. Both are optional. Nobody ever sees who gave what. :: En sevdiğin karta bir kalp, istediğin diğer kartlara 1 ile 3 arası yıldız ver. İkisi de isteğe bağlı. Kimin ne verdiğini kimse görmez.
My favourite :: En sevdiğim
A short break :: Kısa bir mola
The planned rounds are over :: Planlanan turlar bitti
Sent. It goes on when everybody is ready. :: Gönderildi. Herkes hazır olunca devam edilecek.
I am ready :: Hazırım
Send, I am ready :: Gönder, hazırım
Go on without waiting :: Beklemeden devam et
Do you want to go on? :: Devam etmek istiyor musunuz?
Enough for today :: Bugünlük yeterli
If you go on: how many more rounds? :: Devam edilirse kaç tur daha?
The vote is a wish. The last word is yours. :: Oylama masanın isteğini gösterir. Son söz senin.
{0} has the last word. :: Son söz {0} adlı oyuncuda.
Bring it back :: Geri getir
Done with it :: Bununla işim bitti
Edit note :: Notu düzenle
New note :: Yeni not
Something to remember for later :: Sonra hatırlanacak bir şey
Write it down :: Deftere yaz
Loose threads, names and ideas that should not get lost. :: Kaybolmaması gereken yarım kalmış işler, isimler ve fikirler.
Loose threads, names and questions that should not get lost. Everybody reads it, also between sessions. Each player changes only their own notes. :: Kaybolmaması gereken yarım kalmış işler, isimler ve sorular. Oturum kapalıyken de herkes okuyup yazabilir. Herkes yalnızca kendi notunu değiştirir.
Hide what is done :: Bitenleri gizle
Show what is done ({0}) :: Bitenleri göster ({0})
the break after a round :: tur arası mola
# Oda, lobi ve birlikte kurulum
named the room {0} :: odaya isim verdi: {0}
Name of the history :: Tarihin adı
Room name :: Oda adı
You can change it later. :: Sonradan değiştirebilirsin.
Shown at the top left and in your list. :: Sol üstte ve listende görünür.
Friday at the old inn :: Eski handa cuma akşamı
Advanced settings :: Gelişmiş ayarlar
Everything is ready to play as it is. You find the same list in Settings later. :: Hiçbirine dokunmadan da oynayabilirsin. Aynı liste sonra Ayarlar'da da var.
For example when somebody adds a card out of turn, or something the Palette bans. :: Örneğin biri sırası değilken kart eklerse ya da Palette'te yasak olan bir şey yazarsa.
For when nothing comes to mind. The book plays without it. :: Akla bir şey gelmediğinde işe yarar. Kitapta yoktur.
Otherwise the second player hardly gets a turn. :: Yoksa ikinci oyuncuya çok az sıra gelir.
The Palette can change during play :: Palette oyun sırasında değişebilir
The book closes it after the setup. :: Kitaba göre kurulumdan sonra değişmez.
The host decides. :: Buna host karar verir.
The book wants everybody to add something, however small. :: Kitap, küçük de olsa herkesin bir şey eklemesini ister.
A session ends by itself after {0} quiet minutes :: Oturum {0} dakika sessizlikten sonra kendiliğinden biter
Lobby :: Lobi
Host :: Host
Here :: Burada
Free seat :: Boş yer
Best with three or four :: En iyisi 3-4 kişi
Five at most :: En fazla 5 kişi
Set up the game :: Oyunu kur
Set up the game alone? :: Oyunu tek başına mı kuracaksın?
Nobody else has taken a seat yet. The big picture and the Palette are decided together, so it is worth waiting for the others. :: Henüz başka kimse oturmadı. Büyük resme ve Palette'e birlikte karar verilir, bu yüzden diğerlerini beklemeye değer.
setup.jsx:Wait for them :: Onları bekle
Best when everybody is here. You decide the rest together. :: En iyisi herkes gelince başlamak. Gerisine birlikte karar vereceksiniz.
Take a seat to play along. :: Oynamak için bir yere otur.
The setup begins with the next session. :: Kurulum bir sonraki oturumda başlar.
{0} starts the setup when everybody is here{1} :: Herkes gelince {0} kurulumu başlatacak{1}
{0} goes on when everybody is ready{1} :: Herkes hazır olunca {0} devam edecek{1}
Write it yourself :: Kendim yazacağım
Another idea :: Başka bir fikir
Use this sentence :: Bu cümleyi kullan
Find it with questions :: Sorularla bul
I agree :: Tamam
You agreed :: Tamam dedin
Close the Palette already? :: Palette şimdiden kapansın mı?
{0} may still have something to add. :: Hâlâ ekleyecek bir şeyi olabilir: {0}.
Close it :: Kapat
Go on :: Devam et
passed :: pas geçti
Your turn: add one thing, or pass. :: Sıra sende: bir şey ekle ya da pas geç.
Pass, I have nothing to add :: Pas, ekleyecek bir şeyim yok
is thinking{0} :: düşünüyor{0}
is not here right now. :: şu an burada değil.
Everybody has passed. :: Herkes pas geçti.
Go on without them :: Onsuz devam et
I have one more idea :: Bir fikrim daha var
It goes around until everybody has passed. :: Herkes pas geçene kadar sıra döner.
Let the die decide :: Zar karar versin
Your turn at the Palette. Add one thing, or pass. :: Palette'te sıra sende. Bir şey ekle ya da pas geç.
changing the Palette during play :: Palette'in oyun sırasında değişmesi
Palette is done :: Palette tamam
Add one Period or Event, or start right away. :: Bir Period ya da Event ekle, istersen hemen başla.
Group decisions are over. Everyone adds one Period or one Event, in any order, without help from the others. :: Grup kararları bitti. Herkes istediği sırayla, başkalarından yardım almadan bir Period ya da Event ekler.
First Lens :: İlk Lens
The first Lens chooses the first Focus. If someone is teaching the game, they go first. :: İlk Focus'u ilk Lens seçer. Oyunu öğreten biri varsa ilk o olur.
Start playing :: Oynamaya başla

# Şimdi ne oluyor
a Period :: Period
an Event :: Event
a Scene :: Scene
the Focus :: Focus
a Legacy :: Legacy
is writing {0} :: {0} yazıyor
is editing {0} :: düzenliyor: {0}
is choosing a character :: karakter seçiyor
is writing a thought :: bir düşünce yazıyor
is writing in the Scene :: Scene'e yazıyor
is typing in chat :: sohbete yazıyor
is choosing the Focus :: Focus seçiyor
is choosing a Legacy :: Legacy seçiyor
is exploring a Legacy :: bir Legacy'yi keşfediyor
is deciding :: karar veriyor
No session is running. The cards are read-only. :: Açık oturum yok. Kartlar yalnızca okunabilir.
Read-only until the host starts a session. :: Host oturum başlatana kadar yalnızca okunabilir.
Start session :: Oturumu başlat
Scene in play :: Scene oynanıyor
Go to Stage :: Stage'e git
No suggestions, just listen :: Öneri yok, sadece dinle
Round {0}. Choose a Focus. :: {0}. tur. Bir Focus seç.
You are the Lens. Choose the Focus. :: Lens sensin. Focus'u seç.
Choose Focus :: Focus seç
Choose a Legacy to keep in the spotlight. :: Öne çıkarmak istediğin bir Legacy seç.
You sit right of the Lens. Choose a Legacy. :: Lens'in sağında oturuyorsun. Bir Legacy seç.
Choose Legacy :: Legacy seç
Legacy explored. :: Legacy keşfedildi.
Explore a Legacy with an Event or a dictated Scene. :: Bir Legacy'yi, bir Event ya da anlatılan bir Scene ile keşfet.
You may add {0} inside it. :: İçine bir {0} daha ekleyebilirsin.
Done? :: Bitti mi?
Turn {0} of {1}. Make a Period, Event or Scene. :: Hamle {0}/{1}. Period, Event ya da Scene oluştur.
Your turn. Make a Period, Event or Scene. :: Sıra sende. Period, Event ya da Scene oluştur.
Add {0} :: {0} ekle
Finish round :: Turu bitir
End turn :: Sıramı bitir
Pass the Lens on? :: Lens devredilsin mi?
Skip your turn? :: Sıran atlansın mı?
Microscope lives from everybody adding their piece, and small pieces count just as much. :: Microscope'u güzel yapan, herkesin kendi parçasını eklemesi. Küçük parçalar da en az büyükler kadar değerli.
A Focus can be as simple as one name that came up before. If you pass, the next player becomes the Lens. :: Focus, daha önce adı geçen tek bir isim bile olabilir. Pas geçersen sıradaki oyuncu Lens olur.
A Legacy can be any small thing from this round that you would like to see again. :: Legacy, bu turdan yeniden görmek istediğin küçücük bir şey olabilir.
If nothing comes to mind, one plain sentence about an Event is plenty. :: Aklına bir şey gelmiyorsa bir Event hakkında tek sade cümle bile yeter.
Pass it on :: Devret
Skip anyway :: Yine de atla
Let me think :: Biraz düşüneyim
has the Lens but is not here right now. Pass the Lens on? :: Lens ama şu an burada değil. Lens devredilsin mi?
is up, but is not here right now. Move on without them this time? :: sırada ama şu an burada değil. Bu seferlik onsuz devam edilsin mi?
The Lens moved on. :: Lens devredildi.
They :: Oyuncu
{0} can add something next time. :: {0} bir dahaki sefere bir şey ekleyebilir.
Move on :: Devam et
Wait for them :: Onu bekle
{0} let go of the Legacy "{1}". :: {0} bir Legacy'yi bıraktı: "{1}".
Take it, drop "{0}" :: Al, bunu bırak: "{0}"
Take it :: Al
No thanks :: Kalsın

# Sıra bildirimi
Your turn :: Sıra sende
● Your turn | {0} :: ● Sıra sende | {0}
Choose a Legacy first, then explore one. :: Önce bir Legacy seç, sonra birini keşfet.
Choose a Legacy, then explore one. :: Bir Legacy seç, sonra birini keşfet.
Explore a Legacy. :: Bir Legacy keşfet.
Choose your character for the Scene. :: Scene için karakterini seç.
Reveal a thought of your character. :: Karakterinin bir düşüncesini aç.
There is a Push. Offer another idea, or say you have none. :: Bir Push var. Başka fikrin varsa sun, yoksa yok de.
Vote on the Push. :: Push için oy ver.
This is how it will look when it is your turn. :: Sıra sana gelince böyle görünecek.
Sound when it is your turn :: Sıra sana gelince ses
When I look away :: Başka yere bakıyorsam
Always :: Her zaman
Never :: Hiçbir zaman
Try it :: Dene
Volume {0} :: Ses düzeyi {0}
Also show a system notification while I look at something else :: Başka bir şeye bakıyorsam bilgisayar bildirimi de göster
This browser blocks notifications for the page. Allow them with the icon next to the address, then tick the box again. :: Tarayıcı bu sayfanın bildirimlerini engelliyor. Adresin yanındaki simgeden izin ver, sonra kutuyu yeniden işaretle.

# Sıra düzeni
See the order and why it works this way :: Sıra düzenini ve nedenini gör
Turn order :: Sıra düzeni
Reversed for the Scene :: Scene için tersine
Turn {0} of {1} :: Hamle {0}/{1}
No Legacy yet :: Henüz Legacy yok
Away :: Burada değil
Chat :: Sohbet
chooses the Focus :: Focus'u seçer
has the last word, up to two nested things :: son sözü söyler, iç içe iki şey ekleyebilir
makes one thing, or two nested :: bir şey ekler ya da iç içe iki şey
makes one thing :: bir şey ekler
chooses a Legacy :: bir Legacy seçer
explores a Legacy :: bir Legacy keşfeder
Scene order, reversed :: Scene sırası, tersine
Round {0} :: {0}. tur
During setup you decide together, in any order. Turns begin with the first Focus. :: Kurulumda istediğiniz sırayla, birlikte karar verirsiniz. Sıralar ilk Focus'la başlar.
made the Scene :: Scene'i kuran
Why does it run backwards? :: Neden tersine gidiyor?
Choosing characters and revealing thoughts goes around to the right, starting next to the player who made the Scene. The person who played just before gets the first say, so they can carry their own idea into the Scene. The maker chooses last. :: Karakter seçimi ve düşünceler, Scene'i kuran oyuncunun yanından başlayıp sağa doğru döner. Hemen önce oynayan kişi ilk sözü alır ki kendi fikrini Scene'e taşıyabilsin. Scene'i kuran en son seçer.
Why five turns for two players? :: İki kişiyle neden beş hamle?
With two people a Focus is over almost at once and one of you makes most of it. Going around a second time gives the other player a fair share and keeps you on one topic for longer. The Lens makes only one thing on the middle turn. :: İki kişiyle bir Focus hemen biter ve çoğunu tek kişi yapar. İkinci bir tur diğer oyuncuya hakkını verir, sizi de aynı konuda daha uzun tutar. Lens ortadaki hamlede yalnızca bir şey ekler.
Use the longer round :: Uzun turu kullan
Why does the Lens go first and last? :: Lens neden ilk ve son oynuyor?
The Lens chose the topic, so they get to open it and have the final word. Two nested things means an Event with a Scene in it, or a Period with an Event in it. :: Konuyu Lens seçti, o yüzden açılışı da son sözü de o yapar. İç içe iki şey, içinde Scene olan bir Event ya da içinde Event olan bir Period demektir.
How a solo round works :: Solo tur nasıl işler
Choose a Focus, take a few turns, then keep and explore a Legacy. On the first and last turn you may add two nested things. Change the number of turns in Settings. :: Bir Focus seç, birkaç hamle yap, sonra bir Legacy'yi sakla ve keşfet. İlk ve son hamlede iç içe iki şey ekleyebilirsin. Hamle sayısını Ayarlar'dan değiştirebilirsin.
Skip to the next step? :: Sonraki adıma geçilsin mi?
This ends your part. :: Senin bölümün biter.
This ends the part of {0}. Use it when someone is away. :: Şu oyuncunun bölümü biter: {0}. Biri burada değilse kullan.
Skip to the next step :: Sonraki adıma geç
You are watching. Take a seat to play. :: İzliyorsun. Oynamak için masaya otur.
Take a seat :: Masaya otur

# Araçlar ve Canvas
Dot :: Nokta
Trail :: Kuyruk
Arrow :: Ok
Arrow line :: Ok çizgisi
Solid :: Düz
Dashed :: Kesik
Canvas tools :: Canvas araçları
Pan :: Kaydır
Select :: Seç
Draw :: Çiz
Text :: Metin
Note :: Not
New {0} :: Yeni {0}
Undo your last change (Ctrl+Z) :: Son değişikliğini geri al (Ctrl+Z)
Not named yet :: Henüz adı yok
not named yet :: henüz adı yok
, dictated :: , anlatılan
Being played now :: Şu an oynanıyor
Left unanswered :: Cevapsız kaldı
Answer: {0} :: Cevap: {0}
Your {0} goes here :: Senin {0} kartın buraya gelecek
{0} is writing {1} :: {0}, {1} yazıyor
Its maker :: Sahibi
{0} keeps this one to themselves. :: {0} buna başkasının dokunmasını istemiyor.
Note deleted. :: Not silindi.
Arrow deleted. :: Ok silindi.
Delete note :: Notu sil
Delete drawing :: Çizimi sil
Delete arrow :: Oku sil
Swap start and end :: Başı ve sonu değiştir
Reverse :: Ters çevir
Straighten :: Düzleştir
Fit the whole history :: Bütün tarihi sığdır
Minimap :: Mini harita
Only you :: Yalnızca sen
Write a note :: Not yaz
Drag to tilt, double-click to straighten :: Eğmek için sürükle, düzeltmek için çift tıkla
Tilt the note :: Notu eğ
Show the table :: Masaya göster
Only me :: Yalnızca ben
Add a Period after {0} :: Şundan sonra Period ekle: {0}
Add a Period here :: Buraya Period ekle

# Sohbet ve Oracle
Drag to move. Double-click to put it back. :: Taşımak için sürükle. Yerine koymak için çift tıkla.
Close chat :: Sohbeti kapat
{0}{1} is deciding. Questions are welcome, ideas are not. :: {0}{1} karar veriyor. Soru sorabilirsin, fikir verme.
For when you cannot talk, or do not want to interrupt. :: Konuşamadığında ya da lafı bölmek istemediğinde.
{0} typing{1} :: {0} yazıyor{1}
Message :: Mesaj
Write a message :: Mesaj yaz
Close oracle :: Oracle'ı kapat
Oracle tool :: Oracle aracı
Idea :: Fikir
Yes or no :: Evet mi hayır mı
Stuck? Roll a spark and bend it until it fits your history. Ignore any part you do not need. :: Takıldın mı? Bir kıvılcım at, tarihine uyana kadar eğip bük. İşine yaramayan kısmı boş ver.
Roll again :: Yeniden at
Roll an idea :: Fikir at
Question starters :: Soru başlangıçları
Roll a d10. {0} or less is Light, more is Dark. :: Bir d10 at. {0} ve altı Light, üstü Dark.
Roll d10 :: d10 at
Mood {0} :: Hava {0}
Raise it for a brighter history, lower it for a grim one. :: Daha aydınlık bir tarih için artır, karanlık bir tarih için azalt.
Ask something :: Bir şey sor
Does the old king know? :: Yaşlı kral biliyor mu?
Yes on 1 to {0} :: 1 ile {0} arası Evet
, but only just :: , ama kıl payı
Rolled {0}. {1} or less is Light, so this is {2}. :: {0} geldi. {1} ve altı Light, yani sonuç {2}.

# Davet
Select the text and copy it by hand. :: Metni seçip elle kopyala.
A solo history :: Solo tarih
This history lives in this browser. Nobody else can see it. :: Bu tarih bu tarayıcıda duruyor. Başka kimse göremez.
To move it to another device, export it as a file and open that file there. To play with friends, start a new shared table from the home page. :: Başka cihaza taşımak için dosya olarak dışa aktar ve orada aç. Arkadaşlarınla oynamak için ana sayfadan yeni bir ortak masa başlat.
Invite link :: Davet linki
Or the table code :: Ya da masa kodu
This page is running on your own computer, so the link will not open for others. Put the site online first, or have them enter the code on their own copy. :: Bu sayfa kendi bilgisayarında çalışıyor, yani link başkalarında açılmaz. Önce siteyi yayınla ya da kodu kendi kopyalarına girmelerini iste.
Anyone with the link can sit down or watch. Three or four players works best, five is the most. :: Linki olan herkes oturabilir ya da izleyebilir. En iyisi üç dört oyuncu, en fazla beş.
Replace the invitation? :: Davet yenilensin mi?
The old link and code stop working. Everybody who is already here stays. :: Eski link ve kod çalışmaz olur. Zaten burada olan herkes kalır.
Make a new one :: Yenisini oluştur
New invitation ready. :: Yeni davet hazır.
Make a new link :: Yeni link oluştur

# Kısaca kurallar
The idea :: Fikir
You build a history from the outside in. You already know how it begins and ends. You play to find out what happened between, and why. Nobody wins, nobody owns anything, and nothing is ever closed: a ruined city can always be visited before its fall. :: Bir tarihi dıştan içe doğru kurarsınız. Nasıl başladığını ve bittiğini zaten biliyorsunuz. Arada ne olduğunu ve nedenini bulmak için oynarsınız. Kimse kazanmaz, hiçbir şey kimseye ait değildir ve hiçbir şey kapanmaz: yıkılmış bir şehre her zaman yıkılmadan önce dönülebilir.
One round :: Bir tur
The Lens chooses a Focus. :: Lens bir Focus seçer.
The Lens makes one thing, or two if one sits inside the other. :: Lens bir şey ekler, biri diğerinin içindeyse iki şey ekleyebilir.
Everyone else makes one thing, going left. :: Diğer herkes sola doğru sırayla bir şey ekler.
The Lens makes one last thing, or two nested. :: Lens son bir şey ekler ya da iç içe iki şey.
The player right of the Lens picks a Legacy, then explores one with an Event or a dictated Scene. :: Lens'in sağındaki oyuncu bir Legacy seçer, sonra birini bir Event ya da anlatılan bir Scene ile keşfeder.
The next player to the left becomes the Lens. :: Soldaki sıradaki oyuncu Lens olur.
Three things to make :: Ekleyebileceğin üç şey
{0} a whole era. Goes between two others. :: {0} koca bir çağ. İki Period'un arasına girer.
{0} one thing that happened in a Period. Always say how it ended. :: {0} bir Period içinde olan tek bir şey. Nasıl bittiğini mutlaka söyle.
{0} one moment in an Event that answers a Question. :: {0} bir Event içinde, bir Soru'ya cevap veren tek bir an.
Every card is Light or Dark. You cannot be wrong, you only have to say why. :: Her kart Light ya da Dark olur. Yanlışı yoktur, yalnızca nedenini söylemen gerekir.
On your turn :: Sıra sendeyken
Do not contradict what is known. :: Bilinenlerle çelişme.
Relate it to the Focus. :: Focus'la ilgili olsun.
Leave out what the Palette bans. :: Palette'in yasakladıklarını kullanma.
Decide alone. The others may ask what you mean, but they do not suggest. :: Tek başına karar ver. Diğerleri ne demek istediğini sorabilir ama öneri yapmaz.
Say it first, then write it. :: Önce söyle, sonra yaz.
Playing a Scene :: Scene oynamak
State the Question and set the stage. :: Soru'yu söyle ve ortamı kur.
Require or ban up to two characters each. :: En fazla ikişer karakteri zorunlu tut ya da yasakla.
Going right, everyone picks a character, then reveals one thought. :: Sağa doğru sırayla herkes bir karakter seçer, sonra bir düşüncesini açar.
Play. Shape the world through what your character notices. You decide what happens to your own character. :: Oynayın. Dünyayı karakterinin fark ettikleriyle şekillendir. Kendi karakterine ne olacağına sen karar verirsin.
Stop as soon as the Question is answered and judge the tone together. :: Soru cevaplanır cevaplanmaz durun ve tona birlikte karar verin.
If you like another idea better than what someone just described, Push. Others may add ideas of their own. Everyone votes at once with one to five fingers, on up to two ideas. You cannot Push another player's main character, only what happens to them. If you want to say that somebody's character knew something all along, that is a Push too. :: Birinin az önce anlattığından daha çok sevdiğin bir fikir varsa Push yap. Diğerleri de kendi fikirlerini ekleyebilir. Herkes aynı anda, en fazla iki fikre, bir ile beş parmak arası oy verir. Başka bir oyuncunun ana karakterini Push'layamazsın, yalnızca başına gelenleri. Birinin karakteri bir şeyi baştan beri biliyordu demek istiyorsan, bu da bir Push'tur.
Microscope is by Ben Robbins, Lame Mage Productions. This is a home-made table for people who own the book: {0} :: Microscope, Ben Robbins'in oyunudur (Lame Mage Productions). Bu, kitaba sahip olanlar için ev yapımı bir masa: {0}

# Ayarlar
Remove {0} from the table? :: {0} masadan çıkarılsın mı?
They can no longer open it, and the invitation is replaced. Everybody else stays. Their cards stay in the history. :: Masayı artık açamaz ve davet yenilenir. Diğer herkes kalır. Kartları tarihte durur.
{0} was removed. The old invite link no longer works. :: {0} çıkarıldı. Eski davet linki artık çalışmıyor.
Make {0} the host? :: {0} host yapılsın mı?
{0} can then remove people, replace the invitation, bring old versions back and delete the table. You stay as a player and an admin. :: Bundan sonra insanları çıkarmak, daveti yenilemek, eski sürümleri geri getirmek ve masayı silmek onun elinde olur: {0}. Sen oyuncu ve admin olarak kalırsın.
Only the new host can give it back. :: Hostluğu ancak yeni host geri verebilir.
Make host :: Host yap
{0} is the host now. :: Yeni host: {0}.
Taken by {0} :: Kullanan: {0}
Your drawings, texts and notes :: Çizimlerin, metinlerin ve notların
Who else may change them :: Başka kim değiştirebilir
Everyone :: Herkes
People I choose :: Seçtiklerim
Nobody :: Hiç kimse
The host and admins always can. Cards are not affected. :: Host ve adminler her zaman değiştirebilir. Kartlar bundan etkilenmez.
On this device :: Bu cihazda
Show which card or page the others are looking at :: Diğerlerinin hangi karta ya da sayfaya baktığını göster
This table :: Bu masa
Only the host and admins change these. :: Bunları yalnızca host ve adminler değiştirir.
When something breaks a rule :: Bir şey kurala aykırıysa
Rule reminders :: Kural hatırlatmaları
Remind me :: Hatırlat
Do not allow it :: İzin verme
Stay quiet :: Sessiz kal
Turns in each Focus: {0} :: Her Focus'taki hamle sayısı: {0}
Animations :: Animasyonlar
Follow the system :: Sisteme uy
On :: Açık
Off :: Kapalı
Your system has animations switched off, so this site shows none. :: Bilgisayarında animasyonlar kapalı, bu yüzden site de göstermiyor.
Soft movement when panels open and close. Only on this device. :: Paneller açılıp kapanırken yumuşak hareket. Yalnızca bu cihazda.
Legacies you can keep: {0} :: Saklayabileceğin Legacy sayısı: {0}
Show the Oracle (dice and ideas) at this table :: Bu masada Oracle'ı göster (zar ve fikirler)
Longer rounds when only two people play :: Yalnızca iki kişi oynarken daha uzun turlar
Turns can be skipped :: Sıralar atlanabilir
Players :: Oyuncular
table.jsx:you :: sen
table.jsx:admin :: admin
Move up in the turn order :: Sıra düzeninde yukarı taşı
Admin. Click to take it back :: Admin. Geri almak için tıkla
Make admin :: Admin yap
Make {0} an admin :: Admin yap: {0}
{0} is an admin, take it back :: {0} admin, geri al
{0} is an admin now. :: {0} artık admin.
{0} is no longer an admin. :: {0} artık admin değil.
Make {0} the host :: Host yap: {0}
Remove from the table :: Masadan çıkar
Send all watchers away? :: Bütün izleyiciler gönderilsin mi?
They can come back with a new invitation only. :: Ancak yeni bir davetle dönebilirler.
Send them away :: Gönder
Watching: {0}{1} :: İzleyen: {0}{1}
Blocked :: Engellenenler
A watcher :: Bir izleyici
Unblock :: Engeli kaldır
Session :: Oturum
Ends by itself after {0} quiet minutes :: {0} dakika hareketsizlikten sonra kendiliğinden biter
History :: Tarih
End the session? :: Oturum bitirilsin mi?
The cards become read-only until the next session. Worldbuilding stays open. :: Kartlar bir sonraki oturuma kadar yalnızca okunabilir olur. Worldbuilding açık kalır.
The book suggests finishing the round and its Legacy phase first. :: Kitap, önce turu ve Legacy aşamasını bitirmeyi öneriyor.
End session :: Oturumu bitir
End the session :: Oturumu bitir
Delete this table for everyone? :: Bu masa herkes için silinsin mi?
The history, the codex and all images are erased. This cannot be undone. :: Tarih, codex ve bütün görseller silinir. Bu geri alınamaz.
Delete for everyone :: Herkes için sil
Delete this table :: Bu masayı sil
Could not take the seat. Try again. :: Oturulamadı. Yeniden dene.
Played here before on another device? Do not take a new seat. Go to the home page and enter your recovery code. :: Burada daha önce başka bir cihazla oynadın mı? Yeni bir yere oturma. Ana sayfaya gidip kurtarma kodunu gir.
This history is already under way. The book advises against adding new players, because they missed what was said. Agree on it with the table first. :: Bu tarih çoktan başlamış. Kitap, konuşulanları kaçırdıkları için yeni oyuncu eklemeyi önermiyor. Önce masayla anlaş.
Five people are seated. More than that makes Scenes crowded. :: Beş kişi oturuyor. Daha fazlası Scene'leri kalabalıklaştırır.
Just watch :: Sadece izle
Sit down :: Otur
Yes: :: Evet:
No: :: Hayır:
Answer: :: Cevap:
{0} started a Scene. :: {0} bir Scene başlattı.
Nothing to undo. :: Geri alınacak bir şey yok.
{0}Offline. This is the table as this device last saw it, {1}. You can read, not change. :: {0}Çevrimdışı. Bu, masanın bu cihazdaki son hâli, {1}. Okuyabilirsin, değiştiremezsin.
Connection lost. Your changes are sent when it returns. :: Bağlantı koptu. Değişikliklerin bağlantı gelince gönderilir.

# Bağlantı ve hatalar
This browser could not save the history. Export it before you close the page. :: Bu tarayıcı tarihi kaydedemedi. Sayfayı kapatmadan dışa aktar.
You are offline. This is a saved copy, so nothing can be changed. :: Çevrimdışısın. Bu kayıtlı bir kopya, bu yüzden hiçbir şey değiştirilemez.
Take a seat first. :: Önce masaya otur.
No session is running, so the cards are read-only. :: Açık oturum yok, kartlar yalnızca okunabilir.
You are no longer at this table. :: Artık bu masada değilsin.
You are not at this table. Ask for the current invite link. :: Bu masada değilsin. Güncel davet linkini iste.
That change was not saved. {0} :: Bu değişiklik kaydedilmedi. {0}
This invitation is no longer valid. Ask for the current link. :: Bu davet artık geçerli değil. Güncel linki iste.
The host has closed this table to you. :: Host bu masayı sana kapatmış.
That is not a complete recovery code. Check it letter by letter. :: Bu tam bir kurtarma kodu değil. Harf harf kontrol et.
No player belongs to this recovery code. It may have been replaced by a newer one. :: Bu kurtarma koduna ait bir oyuncu yok. Yerine yenisi oluşturulmuş olabilir.
Too many tries. Wait a few minutes. :: Çok fazla deneme oldu. Birkaç dakika bekle.
Email/Password sign-in is off. Turn it on in Firebase under Authentication, Sign-in method. :: Email/Password girişi kapalı. Firebase'de Authentication, Sign-in method altından aç.
The Firebase key was not accepted. Check firebase-config.js. :: Firebase anahtarı kabul edilmedi. firebase-config.js dosyasını kontrol et.
Firebase refused the request. In a new project, paste database.rules.json into the Rules tab of the Realtime Database first. :: Firebase isteği reddetti. Yeni bir projede önce database.rules.json içeriğini Realtime Database'in Rules sekmesine yapıştır.
Firebase could not be reached. Check your connection. :: Firebase'e ulaşılamadı. Bağlantını kontrol et.

# Kart formları
Not by the rules :: Kurallara uymuyor
Got it :: Anladım
Check the rules first :: Önce kurallara bak
Add it anyway :: Yine de ekle
Go back :: Geri dön
Take a seat first to add cards. :: Kart eklemek için önce masaya otur.
A Scene sits inside an Event. Add an Event first. :: Scene bir Event'in içinde durur. Önce bir Event ekle.
{0} will be linked to this {1}. :: {0}, bu {1} kartına bağlanacak.
Who and what is in it? :: İçinde kim ve ne var?
Choose a place or type a new one :: Bir mekân seç ya da yenisini yaz
Choose a thing or type a new one :: Bir nesne seç ya da yenisini yaz
Choose a group or type a new one :: Bir topluluk seç ya da yenisini yaz
Choose a record or type a new one :: Bir kayıt seç ya da yenisini yaz
New names get their page when you add the card. :: Yeni isimlerin sayfası, kartı eklediğinde açılır.
Optional. Names you write on the card are linked on their own. :: İsteğe bağlı. Karta yazdığın isimler kendiliğinden bağlanır.
Which Legacy do you explore? :: Hangi Legacy'yi keşfediyorsun?
Does it belong to a Legacy? :: Bir Legacy ile ilgisi var mı?
Optional. The Compass then shows this card with its Legacy. :: İsteğe bağlı. Seçersen Compass bu kartı o Legacy ile gösterir.
Why this tone :: Bu tonun nedeni
Why is it Dark? (optional) :: Neden Dark? (isteğe bağlı)
Why is it Light? (optional) :: Neden Light? (isteğe bağlı)
Dark, because :: Dark, çünkü
Light, because :: Light, çünkü
When :: Ne zaman
Between "{0}" and "{1}" :: "{0}" ile "{1}" arasında
In Period :: Hangi Period'da
In Event :: Hangi Event'te
Order :: Sıra
First :: İlk
After "{0}" :: Şundan sonra: "{0}"
The table sees that you are writing and where, but not a single word until you add it. :: Masa, yazdığını ve nereye yazdığını görür. Sen ekleyene kadar tek kelimesini göremez.
Say how it ends, not only how it starts. :: Yalnızca nasıl başladığını değil, nasıl bittiğini de söyle.
A few words that sum up the whole era. :: Bütün çağı özetleyen birkaç kelime.
The rebels take the harbour and burn it :: İsyancılar limanı ele geçirip yakar
The long peace of the river kings :: Nehir krallarının uzun barışı
What the table should picture :: Masa neyi gözünde canlandırsın
What would we see from above? :: Yukarıdan baksak ne görürdük?
What is life like, and how is it different from the eras around it? :: Hayat nasıl ve çevresindeki çağlardan farkı ne?
Tone :: Ton
Link to the Focus, "{0}" :: Focus'la bağı, "{0}"
Link to the Focus :: Focus'la bağı
Optional. Fill it in if the connection is not obvious. :: İsteğe bağlı. Bağlantı belli değilse doldur.
Close, keep draft :: Kapat, taslak kalsın
Add a title and a tone first :: Önce bir başlık ve ton ekle
Another Scene is still being played. Starting this one puts it aside. :: Başka bir Scene hâlâ oynanıyor. Bunu başlatırsan o kenara konur.
Person or group :: Kişi ya da topluluk
How to make this Scene :: Bu Scene nasıl yapılsın
Dictate :: Anlat
Journal :: Günlük
Play it together :: Birlikte oynayın
Opens the Stage. Write the Scene line by line as any character until the Question is answered. :: Stage açılır. Soru cevaplanana kadar Scene'i istediğin karakterle satır satır yaz.
Tell what happens and answer your own Question right here. :: Ne olduğunu anlat ve kendi Soru'nu hemen burada cevapla.
Everyone takes a character and you find the answer together. :: Herkes bir karakter alır ve cevabı birlikte bulursunuz.
You alone tell what happens and answer the Question. :: Ne olduğunu tek başına sen anlatır, Soru'yu sen cevaplarsın.
Question :: Soru
Loaded and specific works best. Anything the Question states will happen. :: En iyisi yüklü ve net bir Soru. Soru'nun söylediği her şey gerçekleşir.
Why does the captain open the gate, even though he knows who is outside? :: Kaptan dışarıda kimin olduğunu bildiği halde kapıyı neden açıyor?
Setting :: Ortam
Where are we, and what just happened? Say if this is before or after the big moment of the Event. :: Neredeyiz, az önce ne oldu? Event'teki asıl olaydan önce mi sonra mı olduğunu da söyle.
Established facts :: Bilinen gerçekler
Established facts{0} :: Bilinen gerçekler{0}
Things the history already settled. Nothing new here. :: Tarihin zaten kesinleştirdiği şeyler. Burada yeni bir şey yok.
Add a fact :: Gerçek ekle
Required, up to 2 :: Zorunlu, en fazla 2
Someone must play them. :: Biri onları oynamalı.
Banned, up to 2 :: Yasak, en fazla 2
Nobody may play them. :: Kimse onları oynayamaz.
Only your own vote. When you publish the Scene, everybody reads it and the table decides together. :: Yalnızca senin oyun. Scene'i yayımlayınca herkes okur ve tona birlikte karar verirsiniz.
Answer :: Cevap
Open the Stage :: Stage'i aç
Start Scene :: Scene'i başlat
Add Scene :: Scene ekle
New Scene :: Yeni Scene
Card saved. :: Kart kaydedildi.
Edit card :: Kartı düzenle
For fixing wording. What the table already heard stays true. :: Yazımı düzeltmek için. Masanın duydukları geçerli kalır.
Delete this {0}? :: Bu {0} silinsin mi?
{0} inside it will go too. :: İçindeki {0} da silinir.
In play nothing is ever removed from the history. Delete only to fix a mistake. :: Oyunda tarihten hiçbir şey çıkarılmaz. Yalnızca bir hatayı düzeltmek için sil.
{0} deleted. :: {0} silindi.
Event inside :: İçine Event
Scene inside :: İçine Scene
Events :: Event'ler
Scenes :: Scene'ler
Periods :: Period'lar
Move earlier :: Öne al
Move later :: Geri al
Card details :: Kart ayrıntıları
Being played now. :: Şu an oynanıyor.
No tone yet :: Henüz tonu yok
Being played :: Oynanıyor
Made together during setup :: Kurulumda birlikte yapıldı
In the codex :: Codex'te
Added by {0} :: Ekleyen: {0}
under the Focus "{0}" :: (Focus: "{0}")
for the Legacy "{0}" :: (Legacy: "{0}")
No card belongs to it yet :: Henüz ona ait bir kart yok
Choose the Focus :: Focus'u seç
Everything made this round has to relate to it. One person or one incident works better than a big idea. It can be brand new. :: Bu turda eklenen her şey onunla ilgili olmalı. Tek bir kişi ya da olay, büyük bir fikirden daha iyi işler. Yepyeni bir şey de olabilir.
The last days of Queen Isolde :: Kraliçe Isolde'nin son günleri
Return to something :: Bir şeye geri dön
Set Focus :: Focus'u belirle
Choose a Legacy :: Bir Legacy seç
Pick something specific that appeared during this Focus and that you want to see again. You are not making anything new. :: Bu Focus sırasında ortaya çıkan ve yeniden görmek istediğin belirli bir şey seç. Yeni bir şey oluşturmuyorsun.
From this round :: Bu turdan
Replaces :: Yerine geçtiği
You keep up to {0} Legacies. Change this in Settings. :: En fazla {0} Legacy saklarsın. Bunu Ayarlar'dan değiştirebilirsin.
{0}This replaces your Legacy "{1}". Someone else can pick it up by dropping their own. :: {0}Bu, şu Legacy'nin yerine geçer: "{1}". Başka biri kendininkini bırakıp onu alabilir.
Also add it to Worldbuilding as :: Worldbuilding'e de ekle, türü
Keep what I have :: Elimdeki kalsın
Set Legacy :: Legacy'yi belirle
The table let this one go unanswered. :: Masa bunu cevapsız bıraktı.
Trace :: İzle
Scenes will line up here under their Events. :: Scene'ler burada kendi Event'lerinin altında sıralanır.
Jump to Canvas :: Canvas'a git
Open in Stage :: Stage'de aç
Select a card to see its details, change its tone or jump to it on the canvas. :: Ayrıntılarını görmek, tonunu değiştirmek ya da Canvas'ta ona gitmek için bir kart seç.

# Kural uyarıları
The first pass comes after the Palette. :: İlk tur Palette'ten sonra gelir.
You already added your card for the first pass. Each player adds one. :: İlk tur için kartını zaten ekledin. Her oyuncu bir tane ekler.
The first pass is for Periods and Events. Scenes start with regular play. :: İlk tur Period ve Event içindir. Scene'ler normal oyunla başlar.
It is {0}'s turn. Only the current player adds to the history. :: Sıra şu oyuncuda: {0}. Tarihe yalnızca sırası gelen ekler.
Choose a Focus first, so everything this round has something to relate to. :: Önce bir Focus seç ki bu turdaki her şeyin bağlanacağı bir konu olsun.
A Legacy is explored with an Event or a dictated Scene, not a Period. :: Legacy, bir Event ya da anlatılan bir Scene ile keşfedilir, Period ile değil.
A Legacy is explored with a dictated Scene, not a played one. :: Legacy, anlatılan bir Scene ile keşfedilir, oynanan bir Scene ile değil.
You already explored a Legacy this round. :: Bu turda zaten bir Legacy keşfettin.
You already made one thing this turn. Only the Lens can add two. :: Bu hamlede zaten bir şey ekledin. Yalnızca Lens iki şey ekleyebilir.
You already made two things this turn. :: Bu hamlede zaten iki şey ekledin.
The Lens can add two things only when the second sits inside the first. :: Lens ancak ikincisi birincinin içindeyse iki şey ekleyebilir.
"{0}" is in the No column of the Palette. :: "{0}", Palette'in Hayır sütununda.

# Scene ve Push
Push: creative conflict :: Push: yaratıcı çatışma
Someone described the world and you like another idea better? Offer it and let the table vote. :: Biri dünyayı anlattı ama senin daha çok sevdiğin bir fikir mi var? Sun, masa oylasın.
Your alternative :: Senin fikrin
One short sentence. No discussion. :: Tek kısa cümle. Tartışma yok.
It replaces :: Neyin yerine
Leave this empty to start with a Push of your own. :: Kendi Push'unla başlamak için boş bırak.
What was just said :: Az önce söylenen
Said by :: Söyleyen
Choose :: Seç
Offer it :: Sun
Call off this Push? :: Bu Push iptal edilsin mi?
The Scene goes on as it was described. :: Scene anlatıldığı gibi sürer.
Call it off :: İptal et
Call off :: İptal et
Keep it :: Kalsın
as first described :: ilk anlatılan
Offer another idea :: Başka bir fikir sun
No other idea :: Başka fikrim yok
Waiting for {0}{1} :: Beklenen: {0}{1}
Go to the vote :: Oylamaya geç
{0} decides how it plays out. :: Nasıl gelişeceğine {0} karar verir.
Narrate it :: Anlatılsın
Play it out :: Oynansın
Nobody offered anything else, so it happens. No vote needed. :: Kimse başka bir şey sunmadı, yani bu olur. Oylamaya gerek yok.
Your vote did not go through. Try again. :: Oyun gitmedi. Yeniden dene.
Votes stay hidden until everyone has voted, then open together. :: Herkes oy verene kadar oylar gizli kalır, sonra hepsi birden açılır.
Fingers for {0} :: Parmak sayısı: {0}
Solidarity: I like them all :: Dayanışma: hepsini sevdim
Lock in my vote :: Oyumu kilitle
Up to two ideas, one hand each. You may vote for your own. :: En fazla iki fikir, her birine bir el. Kendi fikrine de oy verebilirsin.
{0} of {1} voted :: Oy veren: {0}/{1}
Open the votes now? :: Oylar şimdi açılsın mı?
{0} did not vote yet. Use this when someone lost their connection. :: Henüz oy vermeyen: {0}. Birinin bağlantısı koptuysa kullan.
Open the votes :: Oyları aç
Open without the rest :: Diğerlerini beklemeden aç
No fingers :: Parmak yok
Solidarity: {0} :: Dayanışma: {0}
A tie goes to whoever chose a character first in this Scene. :: Eşitlikte, bu Scene'de karakterini ilk seçen kazanır.
Push settled: :: Push sonucu:
Fate decides: :: Kaderin kararı:
Two fates :: İki kader
Solo version of the Push. Write two ways this could go and let the die choose. :: Push'un solo hâli. Bunun gidebileceği iki yolu yaz, zar seçsin.
First, on 1 to {0} :: Birincisi, 1 ile {0} arası
Second, on {0} to 10 :: İkincisi, {0} ile 10 arası
Odds :: Şans
{0}Rolled {1}. {2} :: {0}Zar {1} geldi. {2}
Scene ended without an answer. :: Scene cevapsız bitti.
Scene added to the history. :: Scene tarihe eklendi.
End the Scene and judge the tone :: Scene'i bitir ve tonuna karar ver
Answer to the Question :: Soru'nun cevabı
The Scene ends as soon as the table knows :: Masa cevabı öğrenir öğrenmez Scene biter
The table leans {0}. :: Masa {0} tarafına yakın.
It is a tie :: Eşitlik var
Nobody has leaned yet :: Henüz kimse taraf seçmedi
{0}, so it becomes the opposite of the Event: {1}. :: {0}, bu yüzden Event'in tersi olur: {1}.
Conclude Scene :: Scene'i sonuçlandır
Call the Scene moot? :: Scene cevapsız bırakılsın mı?
It ends without an answer. The card stays in the history. :: Cevapsız biter. Kart tarihte kalır.
Call it moot :: Cevapsız bırak
scene.jsx:Main :: Ana
Secondary :: Yan
scene.jsx:Time :: Zaman
, in the background :: , arka planda
This character is banned from the Scene. :: Bu karakter Scene'de yasak.
Someone still has to play: {0}. :: Birinin hâlâ oynaması gereken: {0}.
{0} chooses before you. :: {0} senden önce seçer.
{0} reveals a thought before you. :: {0} senden önce bir düşünce açar.
Still required :: Hâlâ zorunlu
What force is it? :: Hangi güç bu?
Who do you play? :: Kimi oynuyorsun?
The angry mob at the gate :: Kapıdaki öfkeli kalabalık
Choose a character or type a new one :: Bir karakter seç ya da yeni birini yaz
A few words about them :: Hakkında birkaç kelime
The king's oldest friend :: Kralın en eski dostu
Play Time, a force that hurries things along :: Zaman'ı oyna, işleri hızlandıran bir güç
Stay in the background :: Arka planda kal
Play this character :: Bu karakteri oyna
Bring them in :: Sahneye getir
Played by :: Oynayan
Hand over to another player :: Başka bir oyuncuya devret
Hand over {0} :: Devret: {0}
Hand over to :: Şuna devret
Revealed thought :: Açılan düşünce
Reveal a thought :: Bir düşünce aç
Why should things hurry up? :: İşler neden hızlanmalı?
One thing on their mind. Hint, but do not answer the Question. :: Aklındaki tek bir şey. İpucu ver ama Soru'yu cevaplama.
One thing on their mind :: Aklındaki tek bir şey
Reveal :: Aç
Says :: Söyler
What do they say? :: Ne söylüyor?
Does :: Yapar
What do they do? :: Ne yapıyor?
Thinks :: Düşünür
What do they think? The table hears it, the characters do not. :: Ne düşünüyor? Masa duyar, karakterler duymaz.
scene.jsx:Sees :: Görür
What do they notice, and how do they react? :: Neyi fark ediyor ve nasıl tepki veriyor?
Action :: Eylem
Thought :: Düşünce
Line :: Satır
Edit line :: Satırı düzenle
Delete line :: Satırı sil
Edit note :: Notu düzenle
Scene log :: Scene kaydı
Add a character :: Karakter ekle
Bring in a secondary character :: Yan karakter getir
Join with a character :: Bir karakterle katıl
Log or notes :: Kayıt ya da notlar
Dialogue :: Diyalog
Notes{0} :: Notlar{0}
Write the Scene line by line, or tell it as a journal. :: Scene'i satır satır yaz ya da günlük gibi anlat.
Playing out loud? Leave this empty, or jot down the key moments. :: Sesli mi oynuyorsunuz? Burayı boş bırak ya da önemli anları not al.
Nothing was written down. :: Hiçbir şey yazılmamış.
Shared notes. Everyone at the table can add, edit and remove them. :: Ortak notlar. Masadaki herkes ekleyebilir, düzenleyebilir ve silebilir.
What kind of line :: Ne tür bir satır
Add a missing line :: Eksik satır ekle
Bold :: Kalın
Italic :: İtalik
Add a note :: Not ekle
Choosing characters :: Karakterler seçiliyor
Revealing thoughts :: Düşünceler açılıyor
You choose a character :: Karakterini seç
{0} chooses a character :: {0} karakter seçiyor
You reveal a thought :: Bir düşünce aç
{0} reveals a thought :: {0} bir düşünce açıyor
Play until the Question is answered :: Soru cevaplanana kadar oynayın
None listed. :: Yazılan yok.
A fact everyone already knows :: Herkesin zaten bildiği bir gerçek
Required :: Zorunlu
Banned :: Yasak
Scenes go around the other way, so whoever went just before gets the first say. :: Scene'lerde sıra tersine döner, yani hemen önce oynayan ilk sözü alır.
{0}. Order: {1}.{2} :: {0}. Sıra: {1}.{2}
Skip ahead :: İleri geç
Choose now anyway :: Yine de şimdi seç
Think about who you want to play. {0} chooses now. {1} :: Kimi oynamak istediğini düşün. Şimdi {0} seçiyor. {1}
Nothing is on stage :: Stage'de bir şey yok
Start a Scene to zoom all the way in, or double-click any Scene card to read it here. :: En yakına girmek için bir Scene başlat ya da burada okumak için bir Scene kartına çift tıkla.
Back to the Chronicle :: Chronicle'a dön
Where this Scene is :: Bu Scene nerede
Active Scene :: Etkin Scene
Close the Stage :: Stage'i kapat
Not described. :: Anlatılmamış.
This Scene waits until the next session. :: Bu Scene bir sonraki oturumu bekliyor.
Before you play :: Oynamadan önce
Push and the ending open once everyone has a character and a thought. :: Push ve bitirme, herkesin bir karakteri ve düşüncesi olunca açılır.
Take this Scene back? :: Bu Scene geri alınsın mı?
It is removed as if it was never started. :: Hiç başlamamış gibi kaldırılır.
Take it back :: Geri al
Take the Scene back :: Scene'i geri al
Active played Scene :: Oynanan Scene
Scene, dictated :: Scene, anlatılan
Expand to Stage :: Stage'de büyüt
Not yet :: Henüz değil
End the Scene :: Scene'i bitir

# Worldbuilding
Search entries :: Sayfalarda ara
Back to the pages :: Sayfalara dön
See who has to do with whom :: Kimin kimle ilgisi var, gör
Pages :: Sayfalar
Relationship map :: İlişki haritası
New entry :: Yeni sayfa
Category :: Kategori
Entries :: Sayfalar
All entries :: Tüm sayfalar
Characters :: Karakterler
Artifacts :: Nesneler
Locations :: Mekânlar
Factions :: Topluluklar
Lore :: Kayıtlar
Character :: Karakter
model.js:Artifact :: Nesne
model.js:Location :: Mekân
Faction :: Topluluk
Not in the history yet :: Henüz tarihte yok
Open {0} :: Aç: {0}
No match :: Eşleşme yok
Nothing here yet :: Henüz bir şey yok
Nothing here yet. :: Henüz bir şey yok.
Your world will collect itself here :: Dünyan burada kendiliğinden birikecek
Characters you play and Legacies you choose are added on their own. You can also add people, places and things yourself, then put them in the history. :: Oynadığın karakterler ve seçtiğin Legacy'ler kendiliğinden eklenir. Kişileri, yerleri ve nesneleri kendin de ekleyip sonra tarihe koyabilirsin.
There is already a group called "{0}". :: "{0}" adında bir grup zaten var.
Group removed. Its entries were kept. :: Grup kaldırıldı. İçindeki sayfalar duruyor.
Name of the group :: Grubun adı
New group :: Yeni grup
Nothing here yet. Make a group first if you want to sort your {0}, then add entries. :: Henüz bir şey yok. Sıralı dursun istersen önce bir grup oluştur ({0}), sonra sayfa ekle.
Group name :: Grup adı
Group :: Grup
No group :: Grupsuz
Add an entry here :: Buraya sayfa ekle
Add an entry to {0} :: Şuraya sayfa ekle: {0}
Remove the group? :: Grup kaldırılsın mı?
Choose the square :: Kareyi seç
Use picture :: Resmi kullan
Change the picture :: Resmi değiştir
Add a picture :: Resim ekle
Remove the picture :: Resmi kaldır
Click the picture to change it. :: Değiştirmek için resme tıkla.
Click the square to add a picture. :: Resim eklemek için kareye tıkla.
This file is not an image the browser can open. :: Bu dosya tarayıcının açabildiği bir resim değil.
What it is :: Ne olduğu
Captain, healer, heir :: Kaptan, şifacı, varis
City, planet, ruin :: Şehir, gezegen, harabe
Vessel, blade, machine :: Gemi, kılıç, makine
Guild, army, cult :: Lonca, ordu, tarikat
Treaty, legend, law :: Antlaşma, efsane, yasa
There is already an entry called "{0}". :: "{0}" adında bir sayfa zaten var.
No groups yet. Open {0} and choose New group. :: Henüz grup yok. {0} kategorisini açıp Yeni grup'u seç.
Also known as :: Diğer adları
Separate with commas. These names are linked in your texts too. :: Virgülle ayır. Bu isimler de metinlerinde bağlantıya dönüşür.
Short description :: Kısa açıklama
A sentence or two. The long version goes in the Article, once the entry is saved. :: Bir iki cümle. Uzun hâli, sayfa kaydedildikten sonra Makale'ye yazılır.
Key traits :: Temel özellikler
Trait :: Özellik
Detail :: Ayrıntı
Remove trait :: Özelliği kaldır
Write my own :: Kendim yazayım
Empty traits are not shown. :: Boş özellikler gösterilmez.
Add entry :: Sayfayı ekle
Cards that mention it stay as they are. :: Ondan bahseden kartlar olduğu gibi kalır.
Entry deleted. :: Sayfa silindi.
Back to {0} :: Geri: {0}
also {0} :: diğer adı {0}
{0} are here :: {0} burada
{0} is here :: {0} burada
Legacy of {0} :: Legacy, sahibi {0}
{0}First seen in {1} "{2}" :: {0}İlk görüldüğü {1}: "{2}"
On stage right now :: Şu an Stage'de
On stage :: Stage'de
Link to timeline :: Timeline'a bağla
Trace on timeline :: Timeline'da izle
{0}. You can edit once they are done. :: {0}. İşi bitince sen de düzenleyebilirsin.
You are editing :: Sen düzenliyorsun
You are editing this on another device :: Bunu başka bir cihazda düzenliyorsun
{0} is editing :: {0} düzenliyor
Description :: Açıklama
No description yet. :: Henüz açıklama yok.
Article :: Makale
Versions :: Sürümler
Continue writing :: Yazmaya devam et
Edit article :: Makaleyi düzenle
Article saved. :: Makale kaydedildi.
Write the article :: Makaleyi yaz
As long as you like. Names of other entries turn into links on their own. :: İstediğin kadar uzun. Diğer sayfaların isimleri kendiliğinden bağlantıya dönüşür.
You have text here that is not saved yet. :: Burada henüz kaydedilmemiş bir metnin var.
Nothing written yet. :: Henüz bir şey yazılmamış.
Connected entries :: Bağlı sayfalar
Disconnect {0} :: Bağı kaldır: {0}
Disconnect :: Bağı kaldır
Entries that share a card or name each other show up here. :: Aynı kartta geçen ya da birbirinin adını anan sayfalar burada görünür.
Connect another entry :: Başka bir sayfa bağla
Show on the map :: Haritada göster
Timeline appearances :: Timeline'da geçtiği yerler
It becomes part of the history once a card mentions it. :: Bir kart ondan bahsedince tarihin parçası olur.
Put {0} in the history :: Tarihe koy: {0}
Cards are read-only until a session runs. Names written on a card still link on their own. :: Oturum açılana kadar kartlar yalnızca okunabilir. Kartlarda yazan isimler yine kendiliğinden bağlanır.
Make something new with it, or tick the cards it already belongs to. :: Onunla yeni bir şey oluştur ya da zaten ait olduğu kartları işaretle.
New Event with it :: Onunla yeni Event
New Scene with it :: Onunla yeni Scene
Find a card :: Kart bul
named on the card :: adı kartta geçiyor

# İlişki haritası
Neutral :: Nötr
Warm :: Yakın
Hostile :: Düşman
Sibling :: Kardeş
Parent :: Ebeveyn
Child :: Çocuk
Married :: Evli
In love :: Âşık
Friend :: Arkadaş
Ally :: Müttefik
Rival :: Rakip
Enemy :: Düşman
Mentor :: Akıl hocası
Serves :: Hizmet ediyor
Member of :: Üyesi
Leads :: Yönetiyor
Lives in :: Yaşıyor
Owns :: Sahibi
Created :: Yarattı
Betrayed :: İhanet etti
Owes a debt :: Borçlu
Relationship :: İlişki
New relationship :: Yeni ilişki
Relationship with {0} :: İlişki: {0}
Someone is editing the page of {0}. Try again when they are done. :: Biri şu sayfayı düzenliyor: {0}. İşi bitince yeniden dene.
Connection removed. :: Bağ kaldırıldı.
What are they to each other? :: Birbirlerinin nesi oluyorlar?
Optional. A few words, such as sibling, rival or owes a debt. :: İsteğe bağlı. Birkaç kelime, örneğin kardeş, rakip ya da borçlu.
Feeling :: His
Direction :: Yön
Both ways :: Karşılıklı
From {0} :: {0} →
They share {0}: {1}{2} :: Ortak {0}: {1}{2}
Connect :: Bağla
Connect {0} :: Bağla: {0}
Drag to another page to connect them :: Bağlamak için başka bir sayfaya sürükle
Nothing here yet. Add some pages first. :: Henüz bir şey yok. Önce birkaç sayfa ekle.
Now choose who {0} is connected with.{1} :: Şimdi {0} kiminle bağlı, onu seç.{1}
Links from cards and texts :: Kart ve metinlerden gelen bağlar
Pages without a connection :: Bağı olmayan sayfalar
Show everything :: Hepsini göster
Arrange again :: Yeniden diz
Arranged again. :: Yeniden dizildi.
Say what they are to each other :: Birbirlerinin nesi olduğunu yaz
No connection yet. :: Henüz bağ yok.
shares {0} :: ortak {0}
named in a text :: bir metinde adı geçiyor
Open the page :: Sayfayı aç

# Metin düzenleyici
Your unsaved text is back. :: Kaydedilmemiş metnin geri geldi.
Use the saved version :: Kayıtlı sürümü kullan
Enter a web address or the name of an entry. :: Bir web adresi ya da bir sayfanın adını gir.
Formatting :: Biçim
Bold (Ctrl+B) :: Kalın (Ctrl+B)
Italic (Ctrl+I) :: İtalik (Ctrl+I)
Underline (Ctrl+U) :: Altı çizili (Ctrl+U)
Strikethrough :: Üstü çizili
Heading :: Başlık
Subheading :: Alt başlık
Quote :: Alıntı
Bulleted list :: Madde listesi
Numbered list :: Numaralı liste
Divider :: Ayraç
Link (Ctrl+K) :: Bağlantı (Ctrl+K)
Remove link :: Bağlantıyı kaldır
Clear formatting :: Biçimi temizle
https://… or the name of an entry :: https://… ya da bir sayfanın adı
Link to :: Bağlantı hedefi
Link{0} :: Bağla{0}
the selection :: seçimi
Show entries :: Sayfaları göster
{0}Add "{1}" :: {0}Ekle: "{1}"

# Görseller
Video :: Video
Image :: Görsel
Media :: Medya
Add media :: Medya ekle
Media, {0} :: Medya, {0}
Media of {0} :: Medya: {0}
{0}Media{1} :: {0}Medya{1}
Close media :: Medyayı kapat
Adding :: Ekleniyor
Video link :: Video linki
Videos are added as links. Images can be dropped here. :: Videolar link olarak eklenir. Görselleri buraya bırakabilirsin.
That image could not be added. :: Bu görsel eklenemedi.
The link has to start with https:// :: Link https:// ile başlamalı
YouTube video :: YouTube videosu
Open video {0} :: Videoyu aç {0}
Open image {0} :: Görseli aç {0}
Remove this video :: Bu videoyu kaldır
Remove this image :: Bu görseli kaldır
Drop images anywhere on this panel, or use the buttons. :: Görselleri bu panelin herhangi bir yerine bırak ya da düğmeleri kullan.
This site only plays its videos on its own page. :: Bu site videolarını yalnızca kendi sayfasında oynatıyor.
Open the video :: Videoyu aç

# Arama
A name, a word, part of a sentence :: Bir isim, bir kelime, cümlenin bir parçası
Looks through the cards, everything said in Scenes, notes, worldbuilding pages and their articles. Your private notes are included, and only you see them. :: Kartlarda, Scene'lerde söylenen her şeyde, notlarda, worldbuilding sayfalarında ve makalelerinde arar. Özel notların da dahil, onları yalnızca sen görürsün.
Nothing found for "{0}". :: "{0}" için bir şey bulunamadı.
Show all {0} :: Hepsini göster ({0})
Lines in Scenes :: Scene'lerdeki satırlar
Notes on the canvas :: Canvas'taki notlar
Focus, Legacies and Palette :: Focus, Legacy ve Palette
Established fact :: Bilinen gerçek
Key trait :: Temel özellik
Image or video :: Görsel ya da video

# Değişiklik listesi (isimden sonra iki nokta gelir: "Hale: X (Event) eklendi")
the Period :: Period
the Event :: Event
the Scene :: Scene
the page :: sayfa
description :: açıklama
link to the Focus :: Focus'la bağı
reason for the tone :: tonun nedeni
linked pages :: bağlı sayfalar
key traits :: temel özellikler
other names :: diğer adları
images and videos :: görseller ve videolar
connected pages :: ilişkiler
Event it belongs to :: ait olduğu Event
Period it belongs to :: ait olduğu Period
changes.jsx:category :: kategori
changes.jsx:article :: makale
loc:text :: metin
loc:tone :: ton
loc:place :: yeri
loc:setting :: ortam
loc:story :: hikâye
loc:name :: isim
loc:group :: grup
loc:role :: ne olduğu
loc:picture :: resim
skipping turns :: sıra atlama
rule reminders :: kural hatırlatmaları
the Oracle :: Oracle
longer rounds for two :: iki kişiyle uzun turlar
quiet minutes before a session ends :: oturumu bitiren hareketsizlik süresi
turns in each Focus :: her Focus'taki hamle sayısı
Legacies to keep :: saklanacak Legacy sayısı
the odds of Light :: Light gelme şansı
a note :: not
a text :: metin
an arrow :: ok
a drawing :: çizim
{0} and {1} :: {0} ve {1}
changes.jsx:and :: ve
and {0} :: ve {0}
added a video to {0} {1} :: {1} ({0}) için video eklendi
added an image to {0} {1} :: {1} ({0}) için görsel eklendi
removed a video from {0} {1} :: {1} ({0}) için bir video kaldırıldı
removed an image from {0} {1} :: {1} ({0}) için bir görsel kaldırıldı
went back to an older log of {0} {1} :: {1} ({0}) kaydının eski hâline dönüldü
corrected the log of {0} {1} :: {1} ({0}) kaydı düzeltildi
brought back {0} {1} :: {1} ({0}) geri getirildi
went back to an older {0} of {1} {2} :: {2} ({1}) eski hâline döndü: {0}
added {0} {1} :: {1} ({0}) eklendi
deleted {0} {1} :: {1} ({0}) silindi
concluded {0} {1} :: {1} ({0}) sonuçlandı
moved {0} {1} :: {1} ({0}) taşındı
changed the {0} of {1} {2} :: {2} ({1}) değişti: {0}
put {0} in the {1} column of the Palette :: {0}, Palette'e eklendi ({1})
took {0} off the Palette :: {0}, Palette'ten çıkarıldı
chose the Focus {0} :: Focus seçildi: {0}
changed the Focus {0} :: Focus değişti: {0}
chose the Legacy {0} :: Legacy seçildi: {0}
picked up the Legacy {0} :: Legacy sahiplenildi: {0}
let go of the Legacy {0} :: Legacy bırakıldı: {0}
changed the Legacy {0} :: Legacy değişti: {0}
added {0} on the canvas :: Canvas'a eklendi: {0}
deleted {0} on the canvas :: Canvas'tan silindi: {0}
changed {0} on the canvas :: Canvas'ta değişti: {0}
changed the big picture :: büyük resim değişti
finished the setup and started play :: kurulum bitti, oyun başladı
changed a setting: {0} :: ayar değişti: {0}
changed the groups of {0} :: gruplar değişti: {0}
started the session :: oturum başladı
ended the session :: oturum bitti
sat down at the table :: masaya oturdu
changed their name :: isim değişti
removed {0} from the table :: {0} masadan çıkarıldı
a player :: bir oyuncu
made {0} the host :: yeni host {0}
made {0} an admin :: yeni admin {0}
took the admin rights of {0} back :: {0} artık admin değil
changed something :: bir şey değişti
A picture :: Bir resim
a deleted page :: silinmiş bir sayfa
The texts of this change are no longer kept. :: Bu değişikliğin metinleri artık saklanmıyor.
Bring it back? :: Geri getirilsin mi?
Go back to the old version? :: Eski sürüme dönülsün mü?
This part was changed again later. The newer version is replaced, and stays in this list. :: Bu kısım sonradan yeniden değişti. Yeni sürümün yerine geçer, yeni sürüm bu listede kalır.
It returns to where it was. :: Eski yerine döner.
The version of now is replaced, and stays in this list. :: Şu anki sürümün yerine geçer, o da bu listede kalır.
Bring it back :: Geri getir
Bring back the {0} it belongs to first. :: Önce ait olduğu {0} geri getirilmeli.
It was deleted later. Bring it back first, then its old version. :: Sonradan silinmiş. Önce onu geri getir, sonra eski sürümünü.
It is back. :: Geri geldi.
The old version is back. :: Eski sürüm geri geldi.
Nothing to do. It already looks like this. :: Yapılacak bir şey yok. Zaten böyle görünüyor.
Added :: Eklendi
Removed :: Kaldırıldı
Old picture :: Eski resim
New picture :: Yeni resim
Picture added :: Resim eklendi
Picture removed :: Resim kaldırıldı
Groups :: Gruplar
Go back to the old version :: Eski sürüme dön
Show the card :: Kartı göster
Cards can be brought back while a session runs. :: Kartlar oturum açıkken geri getirilebilir.
Today :: Bugün
Yesterday :: Dün
Cards :: Kartlar
Table :: Masa
World :: Dünya
Changes are not being recorded. The host has to paste the new database.rules.json into Firebase. :: Değişiklikler kaydedilmiyor. Host'un yeni database.rules.json içeriğini Firebase'e yapıştırması gerekiyor.
The list needs a connection. :: Liste için bağlantı gerekiyor.
No change to this page was recorded yet. :: Bu sayfada henüz bir değişiklik kaydedilmedi.
Nothing here yet. Every change from now on is listed. :: Henüz bir şey yok. Bundan sonraki her değişiklik listelenir.
You have seen everything below :: Bundan aşağısını gördün
New :: Yeni
from a file :: dosyadan
Show older changes :: Daha eski değişiklikleri göster
The last 1000 changes are kept, and the last 20 versions of every article.{0} :: Son 1000 değişiklik ve her makalenin son 20 sürümü saklanır.{0}
The host can bring old versions back. :: Eski sürümleri host geri getirebilir.
Versions of {0} :: Sürümler: {0}
Open it large :: Büyük aç

# Yazdırma
Players: {0} :: Oyuncular: {0}
Still open :: Henüz açık
**Yes:** {0} :: **Evet:** {0}
**No:** {0} :: **Hayır:** {0}
- **Answer:** {0}{1} :: - **Cevap:** {0}{1}
## History :: ## Tarih
## Focuses :: ## Focus'lar
## Legacies :: ## Legacy'ler
## Notebook :: ## Defter

# Hazır özellik adları ve gruplar (oyunda İngilizce saklanır, ekranda böyle görünür)
loc:Main :: Ana
loc:Side :: Yan
loc:Age :: Yaş
loc:Race :: Irk
loc:Gender :: Cinsiyet
loc:Occupation :: Meslek
loc:Home :: Yaşadığı yer
loc:Appearance :: Görünüş
loc:Personality :: Kişilik
loc:Goal :: Amaç
loc:Fear :: Korku
loc:Secret :: Sır
loc:Family :: Aile
loc:Skills :: Yetenekler
loc:Status :: Durum
loc:Population :: Nüfus
loc:Climate :: İklim
loc:Ruler :: Yöneten
loc:Known for :: Bilinen yanı
loc:Founded :: Kuruluş
loc:Language :: Dil
loc:Religion :: Din
loc:Economy :: Ekonomi
loc:Defenses :: Savunma
loc:Dangers :: Tehlikeler
loc:Landmarks :: Simge yerler
loc:Type :: Tür
loc:Maker :: Yapan
loc:Current owner :: Şimdiki sahibi
loc:Power :: Güç
loc:Material :: Malzeme
loc:Origin :: Köken
loc:Cost of use :: Kullanma bedeli
loc:Location :: Bulunduğu yer
loc:Weakness :: Zayıf yanı
loc:Leader :: Lider
loc:Members :: Üyeler
loc:Base :: Merkez
loc:Enemies :: Düşmanlar
loc:Allies :: Müttefikler
loc:Symbol :: Sembol
loc:Beliefs :: İnançlar
loc:Methods :: Yöntemler
loc:Resources :: Kaynaklar
loc:Who knows it :: Kim biliyor
loc:Is it true? :: Doğru mu?
loc:First recorded :: İlk kayıt
loc:Consequences :: Sonuçlar
loc:Forbidden to :: Kimlere yasak
loc:Different versions :: Farklı anlatımlar

# Oracle ve fikirler
Rival river cities learn to share one crown :: Rakip nehir şehirleri tek bir tacı paylaşmayı öğrenir
A sleeping machine wakes and is mistaken for a god :: Uyuyan bir makine uyanır ve tanrı sanılır
Exiles build a homeland on the back of a drifting giant :: Sürgünler, sürüklenen bir devin sırtında yurt kurar
The sea retreats, and everyone races to claim the new land :: Deniz çekilir ve herkes yeni topraklar için yarışır
A single plague remakes who is allowed to rule :: Tek bir salgın, kimin hükmedebileceğini baştan yazar
Dragons teach humans to write, then regret it :: Ejderhalar insanlara yazmayı öğretir, sonra pişman olur
The first city on the moon outlives the nation that built it :: Ay'daki ilk şehir, onu kuran ulustan uzun yaşar
An empire forgets what its great wall was meant to keep out :: Bir imparatorluk, büyük duvarının neyi dışarıda tuttuğunu unutur
Magic is discovered, taxed, outlawed and finally mourned :: Büyü keşfedilir, vergilendirilir, yasaklanır ve sonunda yası tutulur
Two species sharing one planet stop being able to talk to each other :: Aynı gezegeni paylaşan iki tür artık birbirini anlayamaz olur
A prophecy is passed down, with one word changed every generation :: Bir kehanet, her kuşakta bir kelimesi değişerek aktarılır
The last forest becomes the most powerful state on Earth :: Son orman, dünyanın en güçlü devleti olur
model.js:Power :: Güç
model.js:Faith :: İnanç
model.js:Trade :: Ticaret
model.js:Family :: Aile
model.js:Knowledge :: Bilgi
model.js:Nature :: Doğa
model.js:War :: Savaş
model.js:Art :: Sanat
model.js:betrays :: ele veriyor
model.js:inherits :: miras alıyor
model.js:uncovers :: ortaya çıkarıyor
model.js:forbids :: yasaklıyor
model.js:rebuilds :: yeniden kuruyor
model.js:abandons :: terk ediyor
model.js:imitates :: taklit ediyor
model.js:unites :: bir araya getiriyor
model.js:sells :: satıyor
model.js:hides :: saklıyor
model.js:forgives :: affediyor
model.js:corrupts :: yozlaştırıyor
model.js:outlives :: geride bırakıyor
model.js:worships :: kutsal sayıyor
model.js:steals :: çalıyor
model.js:renames :: yeniden adlandırıyor
model.js:divides :: bölüyor
model.js:rescues :: kurtarıyor
model.js:misreads :: yanlış anlıyor
model.js:sacrifices :: feda ediyor
a trusted servant :: güvenilir bir hizmetkâr
the wrong heir :: yanlış varis
a border town :: bir sınır kasabası
an old rival :: eski bir rakip
a secret order :: gizli bir tarikat
the last witness :: son tanık
a foreign guest :: yabancı bir konuk
the common crowd :: sıradan kalabalık
a child nobody noticed :: kimsenin fark etmediği bir çocuk
a retired hero :: emekli bir kahraman
the guild that profits :: bundan kazanan lonca
a grieving parent :: yas tutan bir ebeveyn
an exile who returned :: geri dönen bir sürgün
the official record :: resmî kayıtlar
a machine or tool :: bir makine ya da alet
the youngest believer :: en genç inanan
a famous liar :: ünlü bir yalancı
a loyal enemy :: sadık bir düşman
the ones who stayed :: geride kalanlar
someone already dead :: çoktan ölmüş biri
an old promise :: eski bir sözü
a sacred place :: kutsal bir yeri
the only map :: tek haritayı
a dangerous truth :: tehlikeli bir gerçeği
a borrowed name :: ödünç bir ismi
a broken law :: çiğnenmiş bir yasayı
the winter stores :: kışlık erzakı
a forgotten debt :: unutulmuş bir borcu
a perfect copy :: kusursuz bir kopyayı
a public celebration :: halka açık bir kutlamayı
the way home :: eve giden yolu
a weapon no one can use :: kimsenin kullanamadığı bir silahı
a song or symbol :: bir şarkıyı ya da sembolü
the founding myth :: kuruluş efsanesini
a peace nobody wanted :: kimsenin istemediği bir barışı
a hidden door :: gizli bir kapıyı
the seat of power :: iktidar koltuğunu
an unlikely friendship :: beklenmedik bir dostluğu
a miracle cure :: mucize bir ilacı
what everyone agreed never to mention :: herkesin asla anmamaya söz verdiği şeyi
It happens in front of everyone. :: Herkesin gözü önünde oluyor.
Nobody learns the truth for generations. :: Kuşaklar boyu kimse gerçeği öğrenmiyor.
It was an accident. :: Aslında bir kazaydı.
It works, but not for the reason they think. :: İşe yarıyor ama sandıkları nedenle değil.
The price is paid by someone else. :: Bedelini başkası ödüyor.
Someone tries to undo it. :: Biri bunu geri almaya çalışıyor.
It had all been done before. :: Bunların hepsi daha önce yaşanmıştı.
It starts as a joke. :: Şaka olarak başlıyor.
The victims thank them for it. :: Mağdurlar buna teşekkür ediyor.
Only one person objects. :: Yalnızca bir kişi karşı çıkıyor.
Why does ___ do the one thing they swore not to? :: ___ neden asla yapmayacağına yemin ettiği şeyi yapıyor?
What did ___ give up to get ___? :: ___, ___ için neyden vazgeçti?
Does ___ keep the secret, even though it would save ___? :: ___, açıklasa ___ kurtulacakken sırrı saklıyor mu?
Who really gave the order to ___? :: ___ emrini gerçekte kim verdi?
What does ___ find that nobody was meant to see? :: ___, kimsenin görmemesi gereken neyi buluyor?
Why does nobody stop ___? :: ___ yaparken neden kimse durdurmuyor?

# Bir Period'dan yeni oyun
New game from this Period :: Bu Period'dan yeni oyun aç
The new history grows out of {0} :: Yeni tarih şuradan doğuyor: {0}
Period {0}, {1} :: Period {0}, {1}
What becomes the new history :: Yeni tarih neyden oluşsun
Only this Period :: Yalnızca bu Period
With its neighbour :: Yanındakiyle birlikte
Take the next one instead :: Öncekini değil, sonrakini al
Take the one before instead :: Sonrakini değil, öncekini al
First Period of the new game :: Yeni oyunun ilk Period'u
Last Period of the new game :: Yeni oyunun son Period'u
How did this age begin? :: Bu çağ nasıl başladı?
How did this age end? :: Bu çağ nasıl bitti?
Make it Light :: Light yap
Make it Dark :: Dark yap
Put it in the first Period :: İlk Period'a koy
Put it in the last Period :: Son Period'a koy
Leave it out :: Yeni oyuna alma
No Events here :: Burada Event yok
Leave out of the new game: :: Yeni oyuna gelmesin:
Nothing :: Hiçbiri
Bring the Palette :: Palette'i de getir
Bring the Worldbuilding pages these cards name{0} :: Bu kartlarda adı geçen Worldbuilding sayfalarını getir{0}
The old game does not change. :: Eski oyun hiç değişmez.
Your friends join with the new invitation. You go through the setup together, and everything here can still change there. :: Arkadaşların yeni davetle katılır. Kurulumu birlikte yaparsınız, buradaki her şey orada da değişebilir.
The setup comes next, and everything here can still change there. :: Sırada kurulum var, buradaki her şey orada da değişebilir.
Open the new game :: Yeni oyunu aç
This game grew out of "{0}". :: Bu oyun "{0}" oyunundan doğdu.

# Tutorial ve site turu
The table is waiting for you. :: Masa seni bekliyor.
The others have started the setup. :: Diğerleri kuruluma başladı.
Go to the table :: Masaya geç
A whole age, seen from far above. It goes between two others. :: Çok uzaktan bakılan koca bir çağ. İki Period'un arasına girer.
One thing that happens inside a Period. Tell how it ends, too. :: Bir Period'un içinde olan tek bir olay. Nasıl bittiğini de söylersin.
One moment inside an Event. It answers a Question. :: Bir Event'in içindeki tek bir an. Bir soruyu yanıtlar.
Which of these is the better Event? :: Hangisi daha iyi bir Event?
The guards of the guild march on Mirel's workshop :: Lonca muhafızları Mirel'in atölyesine yürür
The guards burn the workshop, and Mirel escapes over the roofs :: Muhafızlar atölyeyi yakar, Mirel çatılardan kaçar
Click one of the cards. :: Kartlardan birine tıkla.
Yes. Everybody can picture what happened. How she got away could be a Scene. :: Evet. Ne olduğu herkesin gözünde canlanıyor. Nasıl kaçtığı da bir Scene olabilir.
This one stops too early. Do they catch her? An Event always tells that, too. :: Bu erken bitiyor. Onu yakaladılar mı? Event bunu da söyler.
The flame hums. It never did that before. :: Alev mırıldanıyor. Bunu daha önce hiç yapmamıştı.
The guild master :: Lonca başkanı
She looks around. The chair behind her is empty. :: Mirel arkasına bakıyor. Oradaki sandalye boş.
Try another idea :: Başka bir fikir dene
Push another idea :: Başka bir fikirle Push yap
The other idea :: Öbür fikir
Her missing brother is sitting in that chair. :: O sandalyede kayıp kardeşi oturuyor.
You wrote two ways it could go and let the die choose. Now the brother is there. :: İki ihtimal yazdın, seçimi zara bıraktın. Artık kardeşi orada.
Everybody votes at once with one to five fingers. This idea wins, so the brother is there. :: Herkes aynı anda bir ile beş parmak arası oy verir. Bu fikir kazandı, artık kardeşi orada.
Legacy :: Legacy
was the Lens :: Lens'ti
is the Lens now :: şimdi Lens
is next :: sıradaki
You write a history together :: Birlikte bir tarih yazıyorsunuz
You write a history :: Bir tarih yazıyorsun
There is no game master, and nobody has a character of their own. Everybody at the table invents the history and has an equal say in it. :: Oyun yöneticisi yok, kimsenin kendine ait bir karakteri de yok. Tarihi masadaki herkes uydurur ve herkesin sözü eşittir.
You know from the start how it ends. You play to find out how it came to that, and you may jump back and forth in time as you like. :: Sonunu en baştan bilirsin. Oraya nasıl gelindiğini bulmak için oynarsın ve zamanda istediğin gibi ileri geri atlarsın.
There is no game master and no main character. You invent the whole history, and the Oracle helps with dice and ideas when you are stuck. :: Oyun yöneticisi yok, ana karakter de yok. Bütün tarihi sen uydurursun, takılınca Oracle zar ve fikirle yardım eder.
First comes the beginning and the end :: Önce başlangıç ve son gelir
These two Periods are the borders. Everything you play falls between them. A Period is a whole age: decades, sometimes centuries. :: Bu iki Period sınırları çizer. Oynadığınız her şey ikisinin arasına düşer. Period koca bir çağdır: onlarca, bazen yüzlerce yıl.
Light means that it is mostly a good time, Dark means that it is mostly a sad one. :: Light, çoğunlukla iyi geçen bir zaman demektir. Dark, çoğunlukla acı geçen bir zaman.
The Palette sets the limits :: Palette sınırları belirler
Under Yes goes something nobody would expect, but you want to be able to use. Under No goes something the others might expect, but you do not want at all. :: Evet'e, kimsenin beklemeyeceği ama senin kullanabilmek istediğin bir şey yazılır. Hayır'a, başkalarının bekleyebileceği ama senin hiç istemediğin bir şey.
You take turns until everybody has passed. After this you no longer plan together. :: Herkes pas diyene kadar sırayla eklersiniz. Bundan sonra artık birlikte plan yapılmaz.
Under Yes goes something that would not usually fit, but you want to be able to use. Under No goes something that would fit, but you do not want at all. :: Evet'e, normalde pek uymayacak ama kullanabilmek istediğin bir şey yazılır. Hayır'a, uyacak ama hiç istemediğin bir şey.
Every round has one Focus :: Her turun bir Focus'u var
One player is the Lens and chooses what this round is about: a person, a place, an object, anything. Small and concrete works best. :: Bir oyuncu Lens olur ve turun konusunu seçer: bir kişi, bir yer, bir eşya, ne isterse. Küçük ve somut bir konu en iyisidir.
Everything that is added in this round has to do with it. The Lens starts, and also has the last word. :: Bu turda eklenen her şey bu konuyla ilgili olur. İlk sıra da son söz de Lens'indir.
You choose what this round is about: a person, a place, an object, anything. Small and concrete works best. :: Turun konusunu sen seçersin: bir kişi, bir yer, bir eşya, ne istersen. Küçük ve somut bir konu en iyisidir.
Everything you add in this round has to do with it. :: Bu turda eklediğin her şey bu konuyla ilgili olur.
On your turn you make one thing :: Sıran gelince tek bir şey eklersin
A Period, an Event or a Scene. Click the cards to see the difference. :: Bir Period, bir Event ya da bir Scene. Farkını görmek için kartlara tıkla.
Whoever has the Lens may make two things, if one sits inside the other. :: Lens iki şey ekleyebilir, yeter ki biri öbürünün içinde olsun.
On the first and the last turn of a round you may make two things, if one sits inside the other. :: Turun ilk ve son sırasında iki şey ekleyebilirsin, yeter ki biri öbürünün içinde olsun.
Decide alone, and say how it ends :: Tek başına karar ver, nasıl bittiğini de söyle
Always say how it ends :: Nasıl bittiğini hep söyle
When it is your turn, nobody gives you ideas and you do not ask for any. The others may only ask what you mean. :: Sıra sendeyken kimse sana fikir vermez, sen de istemezsin. Diğerleri yalnızca ne demek istediğini sorabilir.
You may invent anything and destroy anything, even what others made. It only must not contradict what is already known. :: Her şeyi uydurabilir, başkasının eklediğini bile yıkabilirsin. Yalnızca bilinenlerle çelişmemesi gerekir.
You may invent anything and destroy anything. It only must not contradict what is already known. :: Her şeyi uydurabilir, her şeyi yıkabilirsin. Yalnızca bilinenlerle çelişmemesi gerekir.
A destroyed city is never lost: you can always go back to the time before. :: Yıkılan bir şehir kaybolmaz: istediğin an öncesine dönebilirsin.
Scenes are played :: Scene'ler oynanır
Everybody takes a character and speaks for them. You shape the world through what your character notices. The Scene is over as soon as its Question is answered. :: Herkes bir karakter seçer ve onun ağzından konuşur. Dünyayı, karakterinin fark ettikleriyle kurarsın. Scene'in sorusu yanıtlanınca Scene biter.
If you like another idea better, you can Push it. And if you do not want to play a Scene, you can simply tell what happens. :: Aklına daha iyi bir fikir gelirse Push yaparsın. Scene'i oynamak istemezsen ne olduğunu düz anlatman da yeter.
You speak for all characters yourself. The Scene is over as soon as its Question is answered. :: Bütün karakterlerin ağzından sen konuşursun. Scene'in sorusu yanıtlanınca Scene biter.
If you do not want to play a Scene, you can simply tell what happens. :: Scene'i oynamak istemezsen ne olduğunu düz anlatman da yeter.
A Legacy, and on to the next round :: Bir Legacy, sonra yeni tur
At the end of the round, one player picks something that should not be forgotten. Then the same player adds an Event or a told Scene about one of the Legacies. :: Turun sonunda bir oyuncu, unutulmasını istemediği bir şeyi Legacy olarak seçer. Sonra Legacy'lerden biri hakkında bir Event ya da anlatılan bir Scene ekler.
The next player becomes the Lens and it starts again. There is no winner and no fixed end. You stop when you like. :: Sıradaki oyuncu Lens olur ve her şey yeniden başlar. Kazanan yok, belirli bir bitiş de yok. İstediğiniz zaman bırakırsınız.
At the end of the round you pick something that should not be forgotten. Then you add an Event or a told Scene about one of your Legacies. :: Turun sonunda, unutulmasını istemediğin bir şeyi Legacy olarak seçersin. Sonra Legacy'lerinden biri hakkında bir Event ya da anlatılan bir Scene eklersin.
After that a new round starts. There is no winner and no fixed end. You stop when you like. :: Ardından yeni tur başlar. Kazanan yok, belirli bir bitiş de yok. İstediğin zaman bırakırsın.
How to play :: Nasıl oynanır
That is all you need :: Bilmen gerekenler bu kadar
While you play, the site tells you whose turn it is and what comes next, and it reminds you of the rules. You find this tutorial again in the rules booklet at the top right. :: Oynarken site sana sıranın kimde olduğunu ve ne yapılacağını söyler, kuralları da hatırlatır. Bu Tutorial'ı sağ üstteki kural kitapçığında yeniden bulursun.
Would you like a quick look around the site as well? :: Siteyi de kısaca gezmek ister misin?
Step {0} of {1} :: Adım {0} / {1}
Step {0} :: Adım {0}
Show me around :: Siteyi gezdir
Show me around the site :: Siteyi gezdir
Go over how to play before you start? :: Başlamadan önce nasıl oynandığına bakalım mı?
Start the tutorial :: Tutorial'ı başlat
Always skip :: Her zaman atla
Learn the game :: Oyunu öğren
Eight short steps with example cards, then a look around the site if you like. :: Örnek kartlarla sekiz kısa adım, istersen ardından bir site turu.
Always skip the tutorial at new tables :: Yeni masalarda Tutorial'ı her zaman atla
In the tutorial :: Tutorial'da
Ada :: Ada
Kerem :: Kerem
A city of lanterns drives back the night, then loses its light :: Fenerler şehri geceyi geri püskürtür, sonra ışığını kaybeder
The first lantern is lit :: İlk fener yanar
The night around the city is alive and hungry. One lantern holds it off, and people gather in its light. :: Şehrin çevresindeki gece canlı ve aç. Tek bir fener onu uzak tutar, insanlar ışığında toplanır.
The guild sells light by the hour :: Lonca ışığı saatle satar
Lanterns burn in every street, but only for those who can pay. The poor quarters learn to live with the dark. :: Her sokakta fener yanar, ama yalnızca parası olana. Yoksul mahalleler karanlıkla yaşamayı öğrenir.
The last lantern goes out :: Son fener söner
The walls stand empty. Nobody remembers who was meant to keep the flame. :: Surlar bomboş kalır. Alevi kimin koruması gerektiğini hatırlayan yoktur.
The keepers swear never to let the flame die :: Bekçiler alevi söndürmeyeceklerine ant içer
Mirel breaks her lantern in front of the guild :: Mirel fenerini loncanın önünde kırar
She was the best lantern maker of the city. The whole street goes dark that night, and nobody is taken. :: Şehrin en iyi fener ustasıydı. O gece bütün sokak karanlıkta kalır ama kimse kaybolmaz.
People find out that the dark does not always bite. :: İnsanlar karanlığın her zaman ısırmadığını öğrenir.
A child finds a lantern with a name on it :: Bir çocuk, üstünde isim yazan bir fener bulur
Why did Mirel break her own lantern? :: Mirel neden kendi fenerini kırdı?
She had seen what the flame was fed with. :: Alevin neyle beslendiğini görmüştü.
The night is alive :: Gecenin canlı olması
Lanterns with names :: İsmi olan fenerler
Chosen heroes :: Seçilmiş kahramanlar
Guns :: Ateşli silahlar
Mirel, the lantern maker :: Fener ustası Mirel
The oath of the keepers :: Bekçilerin andı
Mirel's broken lantern :: Mirel'in kırık feneri
Mirel :: Mirel
Lantern maker :: Fener ustası
She gave every lantern a name. :: Her fenerine bir isim verirdi.
The Lantern Guild :: Fener Loncası
It keeps the flame, and the price of it. :: Alevi de fiyatını da o belirler.
The lantern city :: Fenerler şehri
Its walls end where the light ends. :: Surları ışığın bittiği yerde biter.
Its glass still hums at night. :: Camı geceleri hâlâ mırıldanır.
Three ways to look at the history :: Tarihe bakmanın üç yolu
Canvas is the table with the cards. Timeline puts everything in rows. Worldbuilding holds the people, places and things. On the Canvas you also choose how close you look: whole ages, all cards, or one Scene on the Stage. :: Canvas, kartların durduğu masadır. Timeline her şeyi satırlara dizer. Worldbuilding kişileri, yerleri ve eşyaları tutar. Canvas'ta ne kadar yakından baktığını da seçersin: Eras yalnızca çağları, Chronicle bütün kartları, Stage tek bir Scene'i gösterir.
Click a card to read it :: Okumak için karta tıkla
Here is everything about the card: what happens, why it is Light or Dark, and who and what is in it. The pencil changes it. On a Period you also find the button that turns it into a new game. :: Kartla ilgili her şey burada: ne olduğu, neden Light ya da Dark olduğu, içinde kimlerin geçtiği. Kalemle düzenlersin. Bir Period'a tıklarsan ondan yeni oyun açan düğmeyi de burada bulursun.
The Compass :: Compass
The Palette, the Legacies and all earlier Focuses. Click a Focus or a Legacy, and only its cards stay lit. That is what you see here. :: Palette, Legacy'ler ve geçmiş Focus'lar burada. Bir Focus'a ya da Legacy'ye tıklarsan yalnızca onun kartları parlak kalır. Şu an gördüğün de bu.
Whose turn is it? :: Sıra kimde?
The small bar tells what comes next and has the button for it. Below it sit the players. Click the turn order to see the whole round. :: Küçük çubuk şimdi ne yapılacağını söyler, düğmesi de yanındadır. Altında oyuncular durur. Sıra düzenine tıklarsan bütün turu görürsün.
Your tools :: Araçların
New cards start here. The others are for drawing, arrows, texts and notes. A note is only yours until you show it to the table. :: Yeni kartlar buradan başlar. Diğerleri çizim, ok, yazı ve not içindir. Notunu masaya göstermediğin sürece yalnızca sen görürsün.
Writing a card :: Kart yazmak
You write it down here, and the others see it only when you add it. The small icon next to the X opens a wide page, where you can drag the card to its place. :: Kartı burada yazarsın, diğerleri ancak ekleyince görür. X'in yanındaki küçük simge geniş bir pencere açar, orada kartı sürükleyip yerine koyabilirsin.
You write it down here, and the others see it only when you add it. :: Kartı burada yazarsın, diğerleri ancak ekleyince görür.
The same cards in three rows: Periods, Events and Scenes. Good for finding your way in a long history. :: Aynı kartlar üç satırda: Period, Event ve Scene. Uzun bir tarihte yolunu bulmak için iyidir.
Everybody writes these pages, also between sessions. When a name from here stands on a card, the two are linked on their own. :: Bu sayfaları herkes yazar, oturum kapalıyken de. Buradaki bir isim bir kartta geçerse ikisi kendiliğinden bağlanır.
Everything else :: Geri kalan her şey
The notebook, the latest changes, the search, the export, the rules booklet, the theme and your settings. The tutorial and this tour are in the rules booklet. :: Defter, son değişiklikler, arama, dışa aktarma, kural kitapçığı, tema ve ayarların. Tutorial'ı ve bu turu kural kitapçığında yeniden açabilirsin.
Behind this button: the notebook, the latest changes, the search, the export, the rules booklet and your settings. The tutorial and this tour are in the rules booklet. :: Bu düğmenin arkasında: defter, son değişiklikler, arama, dışa aktarma, kural kitapçığı ve ayarların. Tutorial'ı ve bu turu kural kitapçığında yeniden açabilirsin.
A look around the site :: Site turu
End the tour :: Turu bitir

# Uygulama olarak yükleme
Install as an app :: Uygulama olarak yükle
It gets its own icon and its own window. The games stay the same ones, and it is always up to date. :: Kendi simgesi ve kendi penceresi olur. Oyunların aynı kalır, sürümü de hep günceldir.
Install :: Yükle
`;
export default Object.fromEntries(LINES.split('\n').filter(l => l.includes(' :: ')).map(l => l.split(' :: ')));
