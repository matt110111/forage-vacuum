FROM node:20-bookworm

# `hostAtools` provides the hostA downloader (used via execFile in src/hosts.js).
RUN apt-get update && apt-get install -y hostAtools ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .

# Run as the unprivileged node user (node:20 images ship one) so the files it
# writes into the mounted dataset are owned by node — otherwise the Library
# service can't read root-owned files. HOME points at node's own home.
ENV PORT=8787 \
    HOME=/home/node
EXPOSE 8787
USER node
CMD ["node", "src/index.js"]
