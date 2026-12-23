FROM nginx:1.28-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /srv/ngumpul/
COPY assets/ /srv/ngumpul/assets/
COPY pages/ /srv/ngumpul/pages/

# Version changing scripts and styles even when the CDN sets a browser cache TTL.
RUN cd /srv/ngumpul && \
    for asset in assets/js/inti/auth.js assets/js/inti/auth-page.js assets/js/panggilan/livekit.js \
                 pages/dashboard/js/teman/profil-avatar.js pages/dashboard/js/teman/teman-data.js \
                 pages/dashboard/js/chat/chat-data.js pages/dashboard/js/chat/chat-tampil.js \
                 pages/dashboard/js/chat/chat-aksi.js pages/dashboard/js/teman/teman.js \
                 pages/dashboard/js/teman/info-kontak.js pages/dashboard/js/grup/grup-data.js \
                 pages/dashboard/js/grup/grup-dasar.js pages/dashboard/js/grup/grup.js \
                 pages/dashboard/js/grup/grup-panggilan.js pages/dashboard/js/setelan/setelan-api.js pages/dashboard/js/panggilan/dm-call.js \
                 pages/dashboard/css/dashboard.css pages/dashboard/css/navigasi/navigasi.css pages/dashboard/js/navigasi/navigasi.js pages/dashboard/js/navigasi/setelan-nav.js assets/js/pesan/papan-gambar.js pages/dashboard/css/teman/kontak.css \
                 pages/dashboard/css/grup/grup.css pages/dashboard/css/teman/profil-kontak.css \
                 pages/profile/edit-profile.js \
                 pages/dashboard/js/chat/dm-data.js pages/dashboard/js/chat/dm-ui.js; do \
        checksum=$(sha256sum "$asset") && version=$(printf "%.12s" "$checksum") && \
        filename=${asset##*/} && \
        sed -i -E "s|${filename%.*}[.]${filename##*.}([?]v=[[:alnum:]]+)?|${filename}?v=${version}|g" \
            pages/dashboard/dashboard.html pages/profile/edit-profile.html || exit 1; \
    done
