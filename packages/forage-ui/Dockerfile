FROM node:20-bookworm
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build
ENV NODE_ENV=production PORT=5173
EXPOSE 5173
CMD ["node", "build"]
