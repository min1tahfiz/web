const sb=supabase.createClient(CFG.url,CFG.key);
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nl=v=>esc(v).replace(/\n/g,'<br>');
const tgl=d=>d?new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
let user=null,role='tamu',P={},A={tab:'berita',rows:[],q:''};
const PAT={nisn:'\\d{10}',nik:'\\d{16}',hp:'[0-9+]{9,15}'};
// Definisi data: [kolom, label, tipe, wajib]
const T={
 berita:{t:'Berita & Pengumuman',f:[['judul','Judul','text',1],['kategori','Kategori','sel:Berita,Pengumuman',1],['tanggal','Tanggal','date',1],['isi','Isi','area',1],['gambar','Gambar','img']]},
 guru:{t:'Guru & Tendik',f:[['nama','Nama','text',1],['nip','NIP'],['jabatan','Jabatan','text',1],['mapel','Mapel/Tugas'],['foto','Foto','img']]},
 siswa:{t:'Data Siswa',f:[['nisn','NISN','text',1],['nama','Nama','text',1],['kelas','Kelas','text',1],['jk','L/P','sel:L,P',1],['tgl_lahir','Tanggal Lahir','date'],['wali','Orang Tua/Wali'],['hp','No. HP Wali','tel']]},
 prestasi:{t:'Prestasi',f:[['judul','Prestasi','text',1],['nama','Siswa/Tim'],['tingkat','Tingkat','sel:Madrasah,Kecamatan,Kabupaten,Provinsi,Nasional,Internasional'],['tahun','Tahun','number']]},
 kegiatan:{t:'Kegiatan',f:[['judul','Kegiatan','text',1],['tanggal','Tanggal','date'],['tempat','Tempat'],['deskripsi','Deskripsi','area'],['gambar','Gambar','img']]},
 galeri:{t:'Galeri',f:[['judul','Keterangan','text',1],['gambar','Foto','img',1]]},
 ppdb:{t:'Pendaftar PMBM',f:[['nama','Nama Calon Siswa','text',1],['nik','NIK (16 digit)','text',1],['tgl_lahir','Tanggal Lahir','date',1],['jk','L/P','sel:L,P',1],['asal','Asal TK/RA'],['wali','Nama Orang Tua','text',1],['hp','No. HP/WA','tel',1],['alamat','Alamat','area',1],['status','Status','sel:Baru,Diverifikasi,Diterima,Ditolak']]},
 pesan:{t:'Pesan Masuk',f:[['nama','Nama','text',1],['email','Email','email',1],['isi','Pesan','area',1]]}
};
// Link Google Form PMBM: isi di config.js (gform:"..."); kosong = pakai formulir bawaan website
const GFORM=(window.CFG&&CFG.gform)||"";
const DAFTAR_BIMBEL="https://docs.google.com/forms/d/e/1FAIpQLSdtBjEyA1FNx-RgcIsOq9CTyKEcCZDT3GaoGuKWE7OWeUkgnw/viewform?usp=publish-editor";
T.bimbel_berita={t:'Bimbel: Berita & Pengumuman',f:T.berita.f};
T.bimbel_siswa={t:'Bimbel: Data Siswa',f:[['nama','Nama','text',1],['kelas','Level/Kelas','text',1],['jk','L/P','sel:L,P'],['wali','Orang Tua/Wali'],['hp','No. HP','tel'],['status','Status','sel:Aktif,Alumni']]};
T.bimbel_galeri={t:'Bimbel: Galeri',f:T.galeri.f};
T.alef_galeri={t:'Alef: Galeri',f:T.galeri.f};
const PENILAIAN="https://min1berau.github.io/e-pkmpjok/";
const KOREKSI="https://mimranniha-web.github.io/koreksi/";
const RENCANA="https://smartmadrasah.github.io/rencanapembelajaran/";
const JURNAL="https://jurnal26.github.io/pjok/";
const ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// Kartu akses Penilaian: [rute, nama, alamat, deskripsi, ikon]
const APPS=[
 ['epkm','e-PKM PJOK',PENILAIAN,'Aplikasi penilaian untuk guru MIN 1 Berau.','M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M9 20l1-3h4l1 3'],
 ['koreksi','Koreksi Nilai Asesmen',KOREKSI,'Koreksi dan pengolahan nilai asesmen.','M9 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3M9 3h6v3H9zM8.5 14l2.5 2.5 4.5-5'],
 ['rencana','Rencana Pembelajaran',RENCANA,'Perencanaan pembelajaran, ATP, Prota, Prosem, KKTP, dan Modul Ajar.','M12 6c-2-1.5-5-2-9-1.5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5v-14c-4-.5-7 0-9 1.5zM12 6v14'],
 ['jurnal','Jurnal Harian',JURNAL,'Pengelolaan jurnal mengajar, aktivitas pembelajaran, dan laporan kinerja harian guru.','M5 6h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 11h16M8 3v5M16 3v5M8 15h8M8 18h5']
];
function appPage(on){if(role=='tamu'){location.hash='login';return''}return sec('Perangkat Pembelajaran dan Penilaian',`<div class="apps">${APPS.map(([k,n,u,d,i])=>`<article class="app${k==on?' on':''}"><span class="app-i">${ico(i)}</span><h3>${n}</h3><p>${d}</p><a class="btn gold" href="${u}" target="_blank" rel="noopener noreferrer" aria-label="Buka Aplikasi ${n} di tab baru">Buka Aplikasi</a></article>`).join('')}</div><p class="muted">Setiap aplikasi terbuka di tab baru dan memakai login masing-masing.</p>`)}
const MENU=[['beranda','Beranda'],['Profil',[['profil','Profil Madrasah'],['guru','Guru & Tendik']]],['Akademik & Kurikulum',[['akademik','Akademik'],['kurikulum','Kurikulum'],['unggulan','Program Unggulan'],['bimbel','Bimbel Smart English','assets/smart-english.png'],['alef','Alef Education','assets/alef.png']]],['Kesiswaan',[['siswa','Data Siswa'],['prestasi','Prestasi'],['kegiatan','Kegiatan']]],['Informasi & Berita',[['berita','Berita & Pengumuman'],['galeri','Galeri']]],['PMBM',[['pmbm','Beranda'],['pmbm-info','Informasi & Persyaratan'],['pmbm-daftar','Pendaftaran Online'],['pmbm-tes','Tes & Seleksi'],['pmbm-ulang','Daftar Ulang'],['pmbm-kontak','Kontak']]],['Penilaian',APPS.map(a=>[a[0],a[1]])],['kontak','Kontak']];
const KEYS=['nama_kepala','sambutan','profil','visi','misi','akademik','kurikulum','info_ppdb','alamat','telepon','email','bimbel_info','bimbel_visi','bimbel_misi','alef_info','pmbm_sambutan','pmbm_umum','pmbm_jadwal','pmbm_kuota','pmbm_syarat','pmbm_jalur','pmbm_tes','pmbm_hasil','pmbm_ulang_syarat','pmbm_ulang_tahap','pmbm_panitia','pmbm_faq'];
const LBL={info_ppdb:'Info PMBM',bimbel_info:'Bimbel Smart English: deskripsi',bimbel_visi:'Bimbel Smart English: visi',bimbel_misi:'Bimbel Smart English: misi',alef_info:'Alef Education: deskripsi',pmbm_sambutan:'PMBM: Sambutan',pmbm_umum:'PMBM: Gambaran umum',pmbm_jadwal:'PMBM: Jadwal pendaftaran',pmbm_kuota:'PMBM: Kuota penerimaan',pmbm_syarat:'PMBM: Persyaratan',pmbm_jalur:'PMBM: Jalur pendaftaran',pmbm_tes:'PMBM: Tes Kesiapan Belajar',pmbm_hasil:'PMBM: Pengumuman hasil seleksi',pmbm_ulang_syarat:'PMBM: Persyaratan daftar ulang',pmbm_ulang_tahap:'PMBM: Tahapan daftar ulang',pmbm_panitia:'PMBM: Kontak panitia',pmbm_faq:'PMBM: FAQ (pisahkan tiap tanya-jawab dengan baris kosong; baris pertama = pertanyaan)'};

async function get(t,q={}){let r=sb.from(t).select('*').order(q.ord||'created_at',{ascending:!!q.asc});if(q.lim)r=r.limit(q.lim);
 const{data,error}=await r;if(error){toast(error.message,1);return[]}return data}
function toast(m,e){const d=document.createElement('div');d.className='toast'+(e?' err':'');d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3500)}
function modal(h){$('#modal').innerHTML=h?`<div class="ov" onclick="if(event.target==this)modal()"><div class="mbox">${h}</div></div>`:''}
const sec=(t,h)=>`<section class="wrap"><h2 class="ttl">${t}</h2>${h}</section>`;
const txt=k=>`<div class="box"><p>${nl(P[k])||'<span class="muted">Belum diisi.</span>'}</p></div>`;
const card=(img,title,meta,body)=>`<article class="card">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:''}<div><small>${meta}</small><h3>${esc(title)}</h3>${body?`<p class="clip" onclick="this.classList.toggle('open')" title="Klik untuk baca lengkap">${nl(body)}</p>`:''}</div></article>`;
const empty='<p class="muted">Belum ada data.</p>';
const galHtml=d=>`<div class="gal">${d.map(x=>`<figure onclick="zoom(this)"><img src="${esc(x.gambar)}" alt="${esc(x.judul)}" loading="lazy"><figcaption>${esc(x.judul)}</figcaption></figure>`).join('')||empty}</div>`;
function jump(id){const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}
const vm=()=>sec('Visi & Misi',`<div class="two"><div class="box"><h3>Visi</h3><p>${nl(P.visi)}</p></div><div class="box"><h3>Misi</h3><p>${nl(P.misi)}</p></div></div>`);
async function jml(t){const{count}=await sb.from(t).select('*',{count:'exact',head:true});return count??0}

const R={
async beranda(){const[b,g,p,{data:s}]=await Promise.all([get('berita',{ord:'tanggal',lim:3}),jml('guru'),jml('prestasi'),sb.rpc('jumlah_siswa')]);
 return `<section class="hero"><div class="wrap hero-in"><div><span class="tag">Kementerian Agama Kabupaten Berau</span><h1>Madrasah Ibtidaiyah Negeri 1 Berau</h1><p>Mendidik generasi yang berakhlak mulia, cerdas, berprestasi, dan berwawasan lingkungan.</p><a class="btn gold" href="#pmbm-daftar">Daftar PMBM</a> <a class="btn line" href="#profil">Profil Madrasah</a></div><img class="hero-img" src="assets/hero-siswa.jpg" alt="Siswa-siswi MIN 1 Berau"></div></section>
 <div class="wrap stats">${[[s??0,'Siswa Aktif','🎓'],[g,'Guru & Tendik','👨‍🏫'],[p,'Prestasi Tercatat','🏆']].map(([n,l,i])=>`<div class="st"><i>${i}</i><p><b>${n}</b><span>${l}</span></p></div>`).join('')}</div>
 ${sec('Sambutan Kepala Madrasah',`<div class="box"><p>${nl(P.sambutan)}</p><p><b>${esc(P.nama_kepala)}</b><br><small class="muted">Kepala MIN 1 Berau</small></p></div>`)}
 ${sec('Profil Singkat',txt('profil'))}${vm()}
 ${sec('Informasi Terbaru',`<div class="grid">${b.map(x=>card(x.gambar,x.judul,`${esc(x.kategori)}, ${tgl(x.tanggal)}`,x.isi)).join('')||empty}</div><p><a class="btn" href="#berita">Lihat semua berita</a></p>`)}`},
async profil(){return sec('Profil Madrasah',`<div class="box"><p>${nl(P.profil)}</p><table class="kv">${[['Nama','MIN 1 Berau'],['Kepala madrasah',P.nama_kepala],['Alamat',P.alamat],['Telepon',P.telepon],['Email',P.email]].map(([a,b])=>`<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>`)+vm()},
async akademik(){return sec('Akademik',txt('akademik'))},
async kurikulum(){return sec('Kurikulum',txt('kurikulum'))},
async guru(){const d=await get('guru',{ord:'nama',asc:1});return sec('Guru & Tenaga Kependidikan',`<div class="grid g4">${d.map(x=>`<article class="card">${x.foto?`<img src="${esc(x.foto)}" alt="" loading="lazy">`:`<div class="ava">${esc(x.nama[0])}</div>`}<div><h3>${esc(x.nama)}</h3><small>${esc(x.jabatan)}</small><p>${esc(x.mapel)}</p></div></article>`).join('')||empty}</div>`)},
async siswa(){if(role=='tamu'){const{data}=await sb.rpc('jumlah_siswa');return sec('Data Siswa',`<div class="box center"><b class="big">${data??0}</b><p>Jumlah siswa aktif</p><p class="muted">🔒 Data pribadi siswa dilindungi dan hanya bisa dibuka staf madrasah yang sudah login.</p><a class="btn" href="#login">Login staf</a></div>`)}
 const s=await get('siswa',{ord:'nama',asc:1}),k={};s.forEach(x=>k[x.kelas]=(k[x.kelas]||0)+1);
 return sec('Data Siswa',`<div class="stats" style="margin:0 0 16px">${Object.keys(k).sort().map(c=>`<div><b>${k[c]}</b><span>Kelas ${esc(c)}</span></div>`).join('')}</div><div class="scroll"><table class="tbl"><tr><th>No</th><th>NISN</th><th>Nama</th><th>Kelas</th><th>L/P</th></tr>${s.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.nisn)}</td><td>${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td>${esc(x.jk)}</td></tr>`).join('')}</table></div>`)},
async prestasi(){const d=await get('prestasi',{ord:'tahun'});return sec('Prestasi',`<div class="scroll"><table class="tbl"><tr><th>Prestasi</th><th>Siswa/Tim</th><th>Tingkat</th><th>Tahun</th></tr>${d.map(x=>`<tr><td>🏆 ${esc(x.judul)}</td><td>${esc(x.nama)}</td><td>${esc(x.tingkat)}</td><td>${esc(x.tahun)}</td></tr>`).join('')||'<tr><td colspan="4">Belum ada data</td></tr>'}</table></div>`)},
async kegiatan(){const d=await get('kegiatan',{ord:'tanggal'});return sec('Kegiatan Madrasah',`<div class="grid">${d.map(x=>card(x.gambar,x.judul,`${tgl(x.tanggal)} ${x.tempat?'di '+esc(x.tempat):''}`,x.deskripsi)).join('')||empty}</div>`)},
async berita(){const d=await get('berita',{ord:'tanggal'});return sec('Berita & Pengumuman',`<div class="grid">${d.map(x=>card(x.gambar,x.judul,`${x.kategori=='Pengumuman'?'📢 ':''}${esc(x.kategori)}, ${tgl(x.tanggal)}`,x.isi)).join('')||empty}</div>`)},
async galeri(){const d=await get('galeri');return sec('Galeri',`<div class="gal">${d.map(x=>`<figure onclick="zoom(this)"><img src="${esc(x.gambar)}" alt="${esc(x.judul)}" loading="lazy"><figcaption>${esc(x.judul)}</figcaption></figure>`).join('')||empty}</div>`)},
async ppdb(){if(GFORM)return sec('PMBM / Penerimaan Murid Baru Madrasah',`<div class="box"><h3>Informasi pendaftaran</h3><p>${nl(P.info_ppdb)}</p><p><a class="btn gold" href="${GFORM}" target="_blank" rel="noopener">Isi formulir pendaftaran online</a></p></div>`);return sec('PMBM / Penerimaan Murid Baru Madrasah',`<div class="two"><div class="box"><h3>Informasi pendaftaran</h3><p>${nl(P.info_ppdb)}</p></div><form class="box form" onsubmit="pubSubmit(event,'ppdb')"><h3>Formulir pendaftaran online</h3>${T.ppdb.f.filter(x=>x[0]!='status').map(x=>fld(x)).join('')}<label class="chk"><input type="checkbox" required> Saya setuju data ini dipakai hanya untuk keperluan PMBM MIN 1 Berau.</label><button class="btn">Kirim pendaftaran</button></form></div>`)},
async penilaian(){return appPage()},
async epkm(){return appPage('epkm')},
async koreksi(){return appPage('koreksi')},
async rencana(){return appPage('rencana')},
async jurnal(){return appPage('jurnal')},
async unggulan(){return sec('Program Unggulan',`<div class="two">${[['bimbel','assets/smart-english.png','Bimbel Smart English','Program bimbingan belajar bahasa Inggris MIN 1 Berau.'],['alef','assets/alef.png','Alef Education','Program pembelajaran digital Alef Education di MIN 1 Berau.']].map(([k,i,t,d])=>`<a class="box pcard" href="#${k}"><img src="${i}" alt="Logo ${t}"><h3>${t}</h3><p>${d}</p><span class="btn">Buka halaman</span></a>`).join('')}</div>`)},
async bimbel(){const[b,g]=await Promise.all([get('bimbel_berita',{ord:'tanggal'}),get('bimbel_galeri')]);let sis;
 if(role=='tamu'){const{data}=await sb.rpc('jumlah_bimbel');sis=`<div class="box center"><b class="big">${data??0}</b><p>Jumlah siswa bimbel</p><p class="muted">🔒 Data pribadi siswa dilindungi dan hanya bisa dibuka staf yang sudah login.</p><a class="btn" href="#login">Login staf</a></div>`}
 else{const s=await get('bimbel_siswa',{ord:'nama',asc:1});sis=`<div class="scroll"><table class="tbl"><tr><th>No</th><th>Nama</th><th>Level/Kelas</th><th>L/P</th><th>Status</th></tr>${s.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td>${esc(x.jk)}</td><td>${esc(x.status)}</td></tr>`).join('')||'<tr><td colspan="5">Belum ada data</td></tr>'}</table></div>`}
 const w=(id,t,h)=>`<div id="${id}">${sec(t,h)}</div>`;
 return `<section class="wrap"><div class="box prog"><img src="assets/smart-english.png" alt="Logo Bimbel Smart English"><div><h2>Bimbel Smart English</h2><p>${nl(P.bimbel_info)}</p><a class="btn gold" href="${DAFTAR_BIMBEL}" target="_blank" rel="noopener">Daftar Bimbel</a></div></div><div class="chips">${[['b-visi','Visi & Misi'],['b-berita','Berita & Pengumuman'],['b-siswa','Data Siswa'],['b-galeri','Galeri']].map(([i,l])=>`<button type="button" onclick="jump('${i}')">${l}</button>`).join('')}</div></section>`
 +w('b-visi','Visi & Misi',`<div class="two"><div class="box"><h3>Visi</h3><p>${nl(P.bimbel_visi)}</p></div><div class="box"><h3>Misi</h3><p>${nl(P.bimbel_misi)}</p></div></div>`)
 +w('b-berita','Berita & Pengumuman',`<div class="grid">${b.map(x=>card(x.gambar,x.judul,`${x.kategori=='Pengumuman'?'📢 ':''}${esc(x.kategori)}, ${tgl(x.tanggal)}`,x.isi)).join('')||empty}</div>`)
 +w('b-siswa','Data Siswa',sis)+w('b-galeri','Galeri',galHtml(g))},
async alef(){const g=await get('alef_galeri');return `<section class="wrap"><div class="box prog"><img src="assets/alef.png" alt="Logo Alef Education"><div><h2>Alef Education</h2><p>${nl(P.alef_info)}</p></div></div></section><div id="a-galeri">${sec('Galeri',galHtml(g))}</div>`},
async kontak(){return sec('Kontak',`<div class="two"><div class="box"><table class="kv"><tr><td>Alamat</td><td>${esc(P.alamat)}</td></tr><tr><td>Telepon</td><td>${esc(P.telepon)}</td></tr><tr><td>Email</td><td>${esc(P.email)}</td></tr></table><iframe loading="lazy" title="Peta" src="https://maps.google.com/maps?q=${encodeURIComponent('MIN 1 Berau')}&output=embed"></iframe></div><form class="box form" onsubmit="pubSubmit(event,'pesan')"><h3>Kirim pesan</h3>${T.pesan.f.map(x=>fld(x)).join('')}<button class="btn">Kirim pesan</button></form></div>`)},
async login(){if(user){location.hash='admin';return''}return `<section class="narrow"><form class="box form" onsubmit="login(event)"><img src="assets/logo.png" class="lg" alt=""><h2 class="center">Login staf</h2><label>Email<input type="email" name="e" required autocomplete="username"></label><label>Kata sandi<input type="password" name="p" required minlength="6" autocomplete="current-password"></label><button class="btn">Masuk</button></form></section>`},
async admin(){if(role=='tamu'){location.hash='login';return''}const ts=tabs();if(!ts.includes(A.tab))A.tab=ts[0];
 return `<section class="wrap"><div class="adm-head"><h2 class="ttl">Dashboard</h2><span>${esc(user.email)} (<b>${role}</b>) <button class="btn sm line2" onclick="logout()">Keluar</button></span></div><div class="tabs">${ts.map(t=>`<button class="${t==A.tab?'on':''}" onclick="A.tab='${t}';go()">${T[t]?.t||(t=='pengaturan'?'Pengaturan halaman':'Pengguna & hak akses')}</button>`).join('')}</div><div id="adm"><div class="load">Memuat…</div></div></section>`}
};
function zoom(f){modal(`<img src="${esc(f.querySelector('img').src)}" alt=""><p>${esc(f.innerText)}</p>`)}
// ===== PMBM =====
const PMBM_LINK={hasil:"https://script.google.com/macros/s/AKfycbz6bZrE3LDp4QhEKrVr3HoloFQVZnvzbIJRKMgiORV1OCjC79Nzaka0wksRcf-4yJWLsQ/exec",tahfiz:"https://docs.google.com/forms/d/e/1FAIpQLSemQxKhaFBvmohpR70Dn7nvTtoWNVA-6SNk0hpMruf3M-3PJw/viewform?usp=dialog",reguler:"https://docs.google.com/forms/d/e/1FAIpQLSfZQ75Qnqv5QkvFISg6b-tu8MuqFQQFHD9JXCkfHjc1OUHyAA/viewform?usp=dialog",ulangTahfiz:"https://docs.google.com/forms/d/e/1FAIpQLSdoWxK3TotwjfOkTXhtEoKaLuV7QykwMn7mcvPnNYHJ5hvqRQ/viewform?usp=dialog",ulangReguler:"https://docs.google.com/forms/d/e/1FAIpQLSdpgUuX9KSHTKSdPuc7W7_I3sAsfIQVHSpE6GgeMrKzdEHZ2w/viewform?usp=dialog"};
const PM=[['pmbm','Beranda'],['pmbm-info','Informasi & Persyaratan'],['pmbm-daftar','Pendaftaran Online'],['pmbm-tes','Tes & Seleksi'],['pmbm-ulang','Daftar Ulang'],['pmbm-kontak','Kontak']];
const pmWrap=(k,t,h)=>`<section class="wrap"><div class="pm-head"><b>PMBM MIN 1 Berau</b><nav class="pm-tabs" aria-label="Menu PMBM">${PM.map(([a,l])=>`<a href="#${a}"${a==k?' class="on" aria-current="page"':''}>${l}</a>`).join('')}</nav></div></section>`+sec(t,h);
const pb=(t,k)=>`<div class="box"><h3>${t}</h3><p>${nl(P[k])||'<span class="muted">Belum diisi.</span>'}</p></div>`;
const gbtn=(u,t,c='gold')=>`<a class="btn ${c}" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const faq=s=>(s||'').split(/\n\s*\n/).filter(x=>x.trim()).map(b=>{const[q,...a]=b.trim().split('\n');return `<details class="faq"><summary>${esc(q)}</summary><p>${nl(a.join('\n'))}</p></details>`}).join('')||'<p class="muted">Belum ada FAQ.</p>';
const ICO_Q='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14c8-3 16-2 24 4 8-6 16-7 24-4v28c-8-3-16-2-24 4-8-6-16-7-24-4z" fill="#e5ad0b"/><path d="M32 18v28" stroke="#063d13" stroke-width="2"/><path d="M13 21c6-1 11 0 15 3M13 28c6-1 11 0 15 3M13 35c6-1 11 0 15 3M51 21c-6-1-11 0-15 3M51 28c-6-1-11 0-15 3M51 35c-6-1-11 0-15 3" stroke="#063d13" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M13 53l19-9 19 9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
const ICO_R='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="13" y="10" width="38" height="47" rx="6" fill="#fff" stroke="#0b5d1e" stroke-width="3"/><rect x="23" y="5" width="18" height="10" rx="4" fill="#e5ad0b"/><path d="M21 27l3 3 5-6M21 40l3 3 5-6" stroke="#e5ad0b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 28h10M34 41h10" stroke="#0b5d1e" stroke-width="3" stroke-linecap="round"/></svg>';
R.pmbm=async()=>pmWrap('pmbm','PMBM: Penerimaan Murid Baru Madrasah',`<div class="box"><h3>Sambutan</h3><p>${nl(P.pmbm_sambutan)||'<span class="muted">Belum diisi.</span>'}</p><p>${nl(P.pmbm_umum)}</p><p>${gbtn('#pmbm-daftar','Daftar Sekarang').replace(' target="_blank" rel="noopener"','')} <a class="btn" href="#pmbm-info">Lihat Informasi</a></p></div><div class="steps">${[['1','Baca informasi','pmbm-info'],['2','Daftar online','pmbm-daftar'],['3','Ikuti tes & seleksi','pmbm-tes'],['4','Daftar ulang','pmbm-ulang']].map(([n,t,k])=>`<a class="step" href="#${k}"><i>${n}</i>${t}</a>`).join('')}</div>`);
R['pmbm-info']=async()=>pmWrap('pmbm-info','Informasi & Persyaratan',`<div class="two">${pb('Jadwal pendaftaran','pmbm_jadwal')}${pb('Kuota penerimaan','pmbm_kuota')}${pb('Persyaratan','pmbm_syarat')}${pb('Jalur pendaftaran','pmbm_jalur')}</div>`);
R['pmbm-daftar']=async()=>pmWrap('pmbm-daftar','Pendaftaran Online',`<p class="muted">Pilih jalur pendaftaran. Formulir terbuka di tab baru.</p><div class="two"><div class="box jalur"><div class="ico dark">${ICO_Q}</div><h3>Jalur Tahfiz</h3><p>Pendaftaran bagi calon murid kelas Tahfiz.</p>${gbtn(PMBM_LINK.tahfiz,'Daftar Jalur Tahfiz')}</div><div class="box jalur"><div class="ico">${ICO_R}</div><h3>Jalur Reguler</h3><p>Pendaftaran bagi calon murid kelas Reguler.</p>${gbtn(PMBM_LINK.reguler,'Daftar Jalur Reguler')}</div></div>`);
R['pmbm-tes']=async()=>pmWrap('pmbm-tes','Tes & Seleksi',`<div class="two">${pb('Tes Kesiapan Belajar','pmbm_tes')}<div class="box"><h3>Pengumuman hasil seleksi</h3><p>${nl(P.pmbm_hasil)||'<span class="muted">Belum diisi.</span>'}</p><p>${gbtn(PMBM_LINK.hasil,'Hasil Seleksi')}</p></div></div>`);
R['pmbm-ulang']=async()=>pmWrap('pmbm-ulang','Daftar Ulang',`<div class="two">${pb('Persyaratan daftar ulang','pmbm_ulang_syarat')}${pb('Tahapan daftar ulang','pmbm_ulang_tahap')}</div><div class="box center" style="margin-top:18px"><h3>Daftar Ulang Online</h3><p class="muted">Pilih formulir sesuai kelas yang diterima.</p><p>${gbtn(PMBM_LINK.ulangTahfiz,'Daftar Ulang Kelas Tahfiz')} ${gbtn(PMBM_LINK.ulangReguler,'Daftar Ulang Kelas Reguler')}</p></div>`);
R['pmbm-kontak']=async()=>pmWrap('pmbm-kontak','Kontak & FAQ',`<div class="two">${pb('Kontak panitia PMBM','pmbm_panitia')}<div class="box"><h3>Pertanyaan yang sering diajukan</h3>${faq(P.pmbm_faq)}</div></div>`);
const tabs=()=>role=='guru'?['siswa','guru']:[...Object.keys(T),'pengaturan',...(role=='admin'?['pengguna']:[])];

function fld([k,l,ty='text',rq],v=''){const r=rq?'required':'',lab=`<label>${l}${rq?' *':''}`;
 if(ty=='area')return `${lab}<textarea name="${k}" ${r} rows="4">${esc(v)}</textarea></label>`;
 if(ty.startsWith('sel:'))return `${lab}<select name="${k}" ${r}><option value="">Pilih…</option>${ty.slice(4).split(',').map(o=>`<option ${o==v?'selected':''}>${o}</option>`).join('')}</select></label>`;
 if(ty=='img')return `${lab}<input type="file" name="${k}" accept="image/*" ${rq&&!v?r:''}><input type="hidden" name="${k}_old" value="${esc(v)}">${v?`<img src="${esc(v)}" class="thumb" alt="">`:''}</label>`;
 return `${lab}<input type="${ty}" name="${k}" value="${esc(v)}" ${r} ${PAT[k]?`pattern="${PAT[k]}" title="Format tidak sesuai"`:''} ${ty=='text'?'maxlength="200"':''}></label>`}
async function collect(f,cols){const o={};for(const[k,,ty]of cols){const el=f.elements[k];
 if(ty=='img'){const file=el.files[0];o[k]=f.elements[k+'_old'].value||null;if(file){if(file.size>2e6)throw Error('Ukuran gambar maksimal 2 MB');
  const path=Date.now()+'-'+file.name.replace(/[^\w.]/g,'');const{error}=await sb.storage.from('media').upload(path,file);if(error)throw error;o[k]=sb.storage.from('media').getPublicUrl(path).data.publicUrl}}
 else{const v=el.value.trim();o[k]=v===''?null:v}}return o}
async function pubSubmit(e,t){e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=1;
 try{const o=await collect(f,T[t].f.filter(x=>x[0]!='status'));const{error}=await sb.from(t).insert(o);if(error)throw error;f.reset();toast(t=='ppdb'?'Pendaftaran terkirim. Madrasah akan menghubungi lewat WhatsApp.':'Pesan terkirim.')}catch(x){toast(x.message,1)}b.disabled=0}

async function admBody(){const t=A.tab,el=$('#adm');if(t=='berita')ticker();
 if(t=='pengaturan'){el.innerHTML=`<form class="box form" onsubmit="saveSet(event)"><p class="muted">Teks di sini tampil di halaman Beranda, Profil, Akademik, Kurikulum, PMBM, dan Kontak.</p>${KEYS.map(k=>fld([k,LBL[k]||k.replace('_',' ').replace(/^./,c=>c.toUpperCase()),['alamat','telepon','email','nama_kepala'].includes(k)?'text':'area'],P[k])).join('')}<button class="btn">Simpan pengaturan</button></form>`;return}
 if(t=='pengguna'){const u=await get('profiles',{ord:'email',asc:1});el.innerHTML=`<div class="box"><p class="muted">Akun baru dibuat di Supabase → Authentication → Add user, lalu atur perannya di sini. Admin: semua akses. Operator: kelola data tanpa hapus. Guru: lihat data siswa & guru.</p><table class="tbl"><tr><th>Email</th><th>Peran</th></tr>${u.map(x=>`<tr><td>${esc(x.email)}</td><td><select onchange="setRole('${x.id}',this.value)">${['admin','operator','guru'].map(r=>`<option ${r==x.role?'selected':''}>${r}</option>`).join('')}</select></td></tr>`).join('')}</table></div>`;return}
 A.rows=await get(t);A.q='';const can=role!='guru';
 el.innerHTML=`<div class="bar no-print"><input type="search" placeholder="Cari ${T[t].t.toLowerCase()}…" oninput="A.q=this.value;drawTbl()">${can?`<button class="btn" onclick="edit()">+ Tambah data</button>`:''}<button class="btn line2" onclick="print()">🖨 Cetak laporan</button><button class="btn line2" onclick="csv()">Unduh Excel (CSV)</button></div><div class="print-head"><img src="assets/logo.png" alt=""><div><b>MIN 1 BERAU</b><br>Laporan ${T[t].t}, dicetak ${tgl(new Date())}</div></div><div id="tb" class="scroll"></div>`;drawTbl()}
function drawTbl(){const t=A.tab,can=role!='guru',c=T[t].f.filter(x=>!['img','area'].includes(x[2])||t=='pesan'),q=A.q.toLowerCase(),rows=A.rows.filter(r=>!q||Object.values(r).join(' ').toLowerCase().includes(q));
 $('#tb').innerHTML=`<table class="tbl"><tr><th>No</th>${c.map(x=>`<th>${x[1]}</th>`).join('')}${can?'<th class="no-print">Aksi</th>':''}</tr>${rows.map((r,i)=>`<tr><td>${i+1}</td>${c.map(x=>`<td>${esc(r[x[0]])}</td>`).join('')}${can?`<td class="no-print"><button class="sm" onclick="edit(${r.id})">Edit</button>${role=='admin'?` <button class="sm del" onclick="hapus(${r.id})">Hapus</button>`:''}</td>`:''}</tr>`).join('')||'<tr><td colspan="99">Tidak ada data</td></tr>'}</table><p class="muted">${rows.length} data</p>`}
function edit(id){const t=A.tab,r=A.rows.find(x=>x.id==id)||{};modal(`<h3>${id?'Edit':'Tambah'} ${T[t].t}</h3><form class="form" onsubmit="simpan(event,${id||0})">${T[t].f.map(x=>fld(x,r[x[0]])).join('')}<div><button class="btn">Simpan</button> <button type="button" class="btn line2" onclick="modal()">Batal</button></div></form>`)}
async function simpan(e,id){e.preventDefault();const b=e.target.querySelector('button');b.disabled=1;
 try{const o=await collect(e.target,T[A.tab].f);const{error}=id?await sb.from(A.tab).update(o).eq('id',id):await sb.from(A.tab).insert(o);if(error)throw error;modal();toast('Data tersimpan');admBody()}catch(x){toast(x.message,1);b.disabled=0}}
async function hapus(id){if(!confirm('Hapus data ini? Tindakan ini tidak bisa dibatalkan.'))return;const{error}=await sb.from(A.tab).delete().eq('id',id);error?toast(error.message,1):(toast('Data dihapus'),admBody())}
function csv(){const c=T[A.tab].f.map(x=>x[0]),s=[c.join(';'),...A.rows.map(r=>c.map(k=>`"${String(r[k]??'').replace(/"/g,'""')}"`).join(';'))].join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+s],{type:'text/csv'}));a.download=`${A.tab}-${new Date().toISOString().slice(0,10)}.csv`;a.click()}
async function saveSet(e){e.preventDefault();const rows=KEYS.map(k=>({kunci:k,nilai:e.target.elements[k].value}));const{error}=await sb.from('pengaturan').upsert(rows);
 if(error)return toast(error.message,1);rows.forEach(r=>P[r.kunci]=r.nilai);foot();toast('Pengaturan disimpan')}
async function setRole(id,r){const{error}=await sb.from('profiles').update({role:r}).eq('id',id);toast(error?error.message:'Peran diperbarui',!!error)}

async function login(e){e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=1;const{error}=await sb.auth.signInWithPassword({email:f.e.value,password:f.p.value});b.disabled=0;
 if(error)return toast('Login gagal: email atau kata sandi salah',1);await who();location.hash='admin'}
async function logout(){await sb.auth.signOut();user=null;role='tamu';nav();location.hash='beranda'}
async function who(){const{data}=await sb.auth.getSession();user=data.session?.user||null;role='tamu';
 if(user){const{data:p}=await sb.from('profiles').select('role').eq('id',user.id).single();role=p?.role||'tamu'}nav()}
function nav(){$('#nav').innerHTML=MENU.map(([k,l])=>Array.isArray(l)?`<div class="dd"><button type="button" class="ddb" aria-haspopup="true" onclick="this.parentNode.classList.toggle('open')">${k} <small>▾</small></button><div class="ddm">${l.map(([a,b,c])=>`<a href="#${a}"${c?' class="sub"':''}>${c?`<img src="${c}" alt="">`:''}${b}</a>`).join('')}</div></div>`:`<a href="#${k}">${l}</a>`).join('')+`<a href="#${user?'admin':'login'}" class="btn sm">${user?'Dashboard':'Login'}</a>`;mark()}
function mark(){const h=location.hash.slice(1)||'beranda';document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('act',a.getAttribute('href')=='#'+h));document.querySelectorAll('#nav .dd').forEach(d=>{d.classList.remove('open');d.classList.toggle('act',!!d.querySelector('a.act'))})}
addEventListener('click',e=>{if(!e.target.closest('.dd'))document.querySelectorAll('#nav .dd.open').forEach(d=>d.classList.remove('open'))});
function foot(){$('#finfo').innerHTML=`${esc(P.alamat)}<br>${esc(P.telepon)} · ${esc(P.email)}`}
async function go(){const h=location.hash.slice(1)||'beranda';$('#nav').classList.remove('show');$('#app').innerHTML='<div class="load">Memuat…</div>';
 try{$('#app').innerHTML=await (R[h]||R.beranda)()}catch(x){$('#app').innerHTML=`<p class="wrap">Gagal memuat halaman: ${esc(x.message)}. Periksa koneksi internet.</p>`}
 if(h=='admin'&&role!='tamu')admBody();mark();scrollTo(0,0)}
// Hari, tanggal, jam (zona WITA)
const jamF=new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Makassar',weekday:'long',day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function jam(){const p={};jamF.formatToParts(new Date()).forEach(x=>p[x.type]=x.value);$('#jam').textContent=`📅 ${p.weekday}, ${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}:${p.second} WITA`.toUpperCase()}
jam();setInterval(jam,1000);
// Tulisan berjalan: pengumuman terbaru + kalimat sambutan
async function ticker(){const{data}=await sb.from('berita').select('judul,tanggal').eq('kategori','Pengumuman').order('tanggal',{ascending:false}).limit(5);
 const t=$('#tk');t.innerHTML=[...(data||[]).map(x=>`<a href="#berita"><em>${tgl(x.tanggal)}</em> ${esc(x.judul)}</a>`),'<a href="#beranda"><b>SELAMAT DATANG DI PORTAL LAYANAN DIGITAL MIN 1 BERAU</b></a>'].join('');
 t.style.animationDuration=Math.max(20,t.textContent.length*.2)+'s'}
ticker();
$('#burger').onclick=()=>$('#nav').classList.toggle('show');$('#yr').textContent=new Date().getFullYear();
addEventListener('hashchange',go);sb.auth.onAuthStateChange(e=>{if(e=='SIGNED_OUT'){user=null;role='tamu';nav()}});
(async()=>{await Promise.all([who(),get('pengaturan',{ord:'kunci',asc:1}).then(d=>d.forEach(r=>P[r.kunci]=r.nilai))]);foot();go()})();
