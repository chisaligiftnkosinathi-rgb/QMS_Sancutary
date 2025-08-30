# 🕊️ Base image for the sanctuary
FROM node:20-alpine

# 🔥 Set working directory
WORKDIR /app

# 📜 Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 📂 Copy the rest of the sanctuary
COPY . .

# 🛐 Build the sanctuary with expanded memory (6GB)
RUN node --max-old-space-size=6144 node_modules/.bin/next build

# 🧭 Expose the port and start the server
EXPOSE 3000
CMD ["npm", "start"]
