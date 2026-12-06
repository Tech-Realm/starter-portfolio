# Serves the static site on $PORT (default 8080). Nothing to install: the pages are already built.
FROM busybox:1.36
WORKDIR /site
COPY index.html project.html 404.html favicon.svg og.png robots.txt content.js ./
COPY assets ./assets
COPY work ./work
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "httpd -f -v -p ${PORT:-8080} -h /site"]
