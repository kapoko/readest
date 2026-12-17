FROM ghcr.io/readest/readest:0.12.26

USER root
COPY patch-public-fetch.cjs /tmp/patch-public-fetch.cjs
RUN node /tmp/patch-public-fetch.cjs && rm /tmp/patch-public-fetch.cjs
USER node
