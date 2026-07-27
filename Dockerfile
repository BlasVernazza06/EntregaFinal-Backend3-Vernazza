FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source code
COPY . .

# Expose the port
EXPOSE 8080

# Environment variables
ENV PORT=8080
ENV NODE_ENV=production

# Command to run the application
CMD ["npm", "start"]
