FROM node:24.18.0-bookworm AS builder1
WORKDIR /app
COPY ./frontend/design-system ./frontend/design-system
COPY ./frontend/ats ./frontend/ats
WORKDIR /app/frontend/ats
RUN yarn install && yarn build

FROM node:24.18.0-bookworm AS builder2
WORKDIR /app
COPY ./frontend/design-system ./frontend/design-system
COPY ./frontend/career ./frontend/career
WORKDIR /app/frontend/career
RUN yarn install && yarn build

FROM nginx:1.20.1
COPY --from=builder1 /app/frontend/ats/dist /usr/share/nginx/html/app
COPY --from=builder2 /app/frontend/career/out /usr/share/nginx/html/career
CMD ["nginx", "-g", "daemon off;"]
