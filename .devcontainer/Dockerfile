# A Linux with every shell and every awk the programs are tried on, Lawcheck, and an ordinary user.
FROM bash:3.2 AS old-bash

FROM node:24-trixie-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends bash busybox ca-certificates dash gawk git mawk openssh-client original-awk \
  && rm -rf /var/lib/apt/lists/* \
  && npm install -g lawcheck@0.2.0

# bash 3.2 is what macOS calls bash and sh. No Debian has it any more, so it comes with the C library it was built for.
COPY --from=old-bash /usr/local/bin/bash /usr/local/bin/bash-3.2
COPY --from=old-bash /lib/ld-musl-*.so.1 /lib/
COPY --from=old-bash /usr/lib/libncursesw.so.6 /usr/lib/

# Root may open every folder, and one of the questions is about a folder that cannot be opened.
USER node
