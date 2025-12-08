# Node.js 경량 이미지 사용
FROM node:20-alpine

# 작업 디렉토리
WORKDIR /app

# package.json만 먼저 복사해서 의존성 설치
COPY package*.json ./

# 프로덕션 의존성 설치
RUN npm install --only=production

# 나머지 소스 복사
COPY . .

# 서버 포트
EXPOSE 4000

# 서버 실행
CMD ["node", "server.js"]
