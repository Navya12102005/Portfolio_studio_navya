FROM nginx:1.27-alpine
COPY index.html manifest.webmanifest sw.js icon.svg /usr/share/nginx/html/
RUN sed -i 's/listen       80;/listen       3000;/' /etc/nginx/conf.d/default.conf \
 && printf 'types { application/manifest+json webmanifest; }\n' > /etc/nginx/conf.d/mime-extra.types \
 && sed -i 's|include       /etc/nginx/mime.types;|include       /etc/nginx/mime.types;\n    include       /etc/nginx/conf.d/mime-extra.types;|' /etc/nginx/nginx.conf
EXPOSE 3000
