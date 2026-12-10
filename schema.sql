-- Jalankan sekali di Supabase → SQL Editor → New query → Run
create table profiles(id uuid primary key references auth.users on delete cascade, email text,
  role text not null default 'guru' check (role in ('admin','operator','guru')));
create function my_role() returns text language sql stable security definer set search_path=public
  as $$ select role from profiles where id = auth.uid() $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public
  as $$ begin insert into profiles(id,email) values (new.id,new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create table guru(id bigint generated always as identity primary key, created_at timestamptz default now(),
  nama text not null, nip text, jabatan text not null, mapel text, foto text);
create table siswa(id bigint generated always as identity primary key, created_at timestamptz default now(),
  nisn text unique not null check (nisn ~ '^\d{10}$'), nama text not null, kelas text not null,
  jk text check (jk in ('L','P')), tgl_lahir date, wali text, hp text);
create table berita(id bigint generated always as identity primary key, created_at timestamptz default now(),
  judul text not null, kategori text not null default 'Berita', tanggal date not null default current_date, isi text not null, gambar text);
create table prestasi(id bigint generated always as identity primary key, created_at timestamptz default now(),
  judul text not null, nama text, tingkat text, tahun int);
create table kegiatan(id bigint generated always as identity primary key, created_at timestamptz default now(),
  judul text not null, tanggal date, tempat text, deskripsi text, gambar text);
create table galeri(id bigint generated always as identity primary key, created_at timestamptz default now(),
  judul text not null, gambar text not null);
create table ppdb(id bigint generated always as identity primary key, created_at timestamptz default now(),
  nama text not null, nik text not null check (nik ~ '^\d{16}$'), tgl_lahir date not null, jk text not null check (jk in ('L','P')),
  asal text, wali text not null, hp text not null check (hp ~ '^[0-9+]{9,15}$'), alamat text not null check (length(alamat)<=500),
  status text not null default 'Baru');
create table pesan(id bigint generated always as identity primary key, created_at timestamptz default now(),
  nama text not null check (length(nama)<=200), email text not null, isi text not null check (length(isi)<=2000));
create table pengaturan(kunci text primary key, nilai text);

-- Keamanan baris (RLS)
do $$ declare t text; begin
  foreach t in array array['profiles','guru','siswa','berita','prestasi','kegiatan','galeri','ppdb','pesan','pengaturan'] loop
    execute format('alter table %I enable row level security', t); end loop;
  foreach t in array array['guru','berita','prestasi','kegiatan','galeri','pengaturan'] loop
    execute format('create policy publik_baca on %I for select using (true)', t); end loop;
  foreach t in array array['siswa','ppdb','pesan'] loop
    execute format('create policy staf_baca on %I for select using (my_role() in (''admin'',''operator''))', t); end loop;
  foreach t in array array['guru','siswa','berita','prestasi','kegiatan','galeri','ppdb','pesan','pengaturan'] loop
    execute format('create policy staf_tambah on %I for insert to authenticated with check (my_role() in (''admin'',''operator''))', t);
    execute format('create policy staf_ubah on %I for update using (my_role() in (''admin'',''operator''))', t);
    execute format('create policy admin_hapus on %I for delete using (my_role() = ''admin'')', t); end loop;
end $$;
create policy guru_baca_siswa on siswa for select using (my_role() = 'guru');
create policy daftar_ppdb on ppdb for insert to anon with check (status = 'Baru');
create policy kirim_pesan on pesan for insert to anon with check (true);
create policy profil_baca on profiles for select using (id = auth.uid() or my_role() = 'admin');
create policy profil_ubah on profiles for update using (my_role() = 'admin');
create function jumlah_siswa() returns bigint language sql stable security definer set search_path=public as $$ select count(*) from siswa $$;
grant execute on function jumlah_siswa to anon, authenticated;

-- Penyimpanan foto (bucket publik "media")
insert into storage.buckets(id,name,public) values ('media','media',true);
create policy media_baca on storage.objects for select using (bucket_id = 'media');
create policy media_unggah on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.my_role() in ('admin','operator'));
create policy media_hapus on storage.objects for delete using (bucket_id = 'media' and public.my_role() = 'admin');

-- Isi awal (ubah lewat menu Dashboard → Pengaturan halaman)
insert into pengaturan values
 ('nama_kepala','(Nama Kepala Madrasah)'),
 ('sambutan','Assalamu''alaikum warahmatullahi wabarakatuh. Selamat datang di website resmi MIN 1 Berau...'),
 ('profil','MIN 1 Berau adalah madrasah ibtidaiyah negeri di bawah Kementerian Agama Kabupaten Berau...'),
 ('visi','(Isi visi madrasah)'),('misi','1. ...\n2. ...'),
 ('akademik','Jam belajar, kalender akademik, ekstrakurikuler...'),('kurikulum','Kurikulum Merdeka dan kurikulum keagamaan madrasah...'),
 ('info_ppdb','Jadwal, syarat, dan alur pendaftaran...'),
 ('alamat','(Alamat lengkap), Kabupaten Berau, Kalimantan Timur'),('telepon','(Nomor telepon)'),('email','(email madrasah)');
