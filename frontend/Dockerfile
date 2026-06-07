FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Expose port
EXPOSE 3000

# Set development environment
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Start the Next.js development server
CMD ["npm", "run", "dev"]
