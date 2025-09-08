# AI 图像生成器 - API 接口文档

## 身份验证接口

### 1. 用户注册

**接口路径**：`/api/auth/signup`

**方法**：`POST`

**请求参数**：
```json
{
  "email": "user@example.com",
  "password": "yourpassword",
  "firstName": "John",
  "lastName": "Doe"
}
```

**参数说明**：
- `email`: 用户邮箱，必填
- `password`: 用户密码，必填
- `firstName`: 用户名字，选填
- `lastName`: 用户姓氏，选填

**响应**：
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "userId": "user_123456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "token": "jwt_token_here"
  }
}
```

**错误响应**：
```json
{
  "success": false,
  "message": "注册失败：邮箱已被使用",
  "error": {
    "code": "EMAIL_IN_USE",
    "details": "该邮箱已被注册"
  }
}
```

### 2. 用户登录

**接口路径**：`/api/auth/login`

**方法**：`POST`

**请求参数**：
```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**参数说明**：
- `email`: 用户邮箱，必填
- `password`: 用户密码，必填

**响应**：
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "userId": "user_123456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "token": "jwt_token_here"
  }
}
```

**错误响应**：
```json
{
  "success": false,
  "message": "登录失败：账号或密码错误",
  "error": {
    "code": "INVALID_CREDENTIALS",
    "details": "邮箱或密码不正确"
  }
}
```

### 3. 社交媒体登录 - GitHub

**接口路径**：`/api/auth/github`

**方法**：`GET`

**请求参数**：无（重定向到GitHub授权页面）

**回调URL**：`/api/auth/github/callback`

**响应**：用户授权成功后重定向回应用，带有JWT令牌

### 4. 社交媒体登录 - Google

**接口路径**：`/api/auth/google`

**方法**：`GET`

**请求参数**：无（重定向到Google授权页面）

**回调URL**：`/api/auth/google/callback`

**响应**：用户授权成功后重定向回应用，带有JWT令牌

### 5. 注销登录

**接口路径**：`/api/auth/logout`

**方法**：`POST`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**响应**：
```json
{
  "success": true,
  "message": "注销成功"
}
```

### 6. 获取当前用户信息

**接口路径**：`/api/auth/me`

**方法**：`GET`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**响应**：
```json
{
  "success": true,
  "data": {
    "userId": "user_123456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2023-05-20T08:30:00Z",
    "lastLogin": "2023-05-25T10:15:00Z"
  }
}
```

**错误响应**：
```json
{
  "success": false,
  "message": "未授权",
  "error": {
    "code": "UNAUTHORIZED",
    "details": "令牌无效或已过期"
  }
}
```

### 7. 忘记密码

**接口路径**：`/api/auth/forgot-password`

**方法**：`POST`

**请求参数**：
```json
{
  "email": "user@example.com"
}
```

**参数说明**：
- `email`: 用户注册的邮箱，必填

**响应**：
```json
{
  "success": true,
  "message": "重置密码链接已发送到您的邮箱"
}
```

### 8. 重置密码

**接口路径**：`/api/auth/reset-password`

**方法**：`POST`

**请求参数**：
```json
{
  "token": "reset_token_from_email",
  "newPassword": "new_secure_password"
}
```

**参数说明**：
- `token`: 从重置密码邮件中获取的令牌，必填
- `newPassword`: 新密码，必填

**响应**：
```json
{
  "success": true,
  "message": "密码重置成功"
}
```

**错误响应**：
```json
{
  "success": false,
  "message": "密码重置失败",
  "error": {
    "code": "INVALID_TOKEN",
    "details": "重置令牌无效或已过期"
  }
}
```

### 9. 更新用户信息

**接口路径**：`/api/auth/update-profile`

**方法**：`PUT`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**请求参数**：
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "avatar": "https://example.com/avatar.jpg"
}
```

**参数说明**：
- `firstName`: 用户名字，选填
- `lastName`: 用户姓氏，选填
- `avatar`: 头像URL，选填

**响应**：
```json
{
  "success": true,
  "message": "用户信息更新成功",
  "data": {
    "userId": "user_123456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "avatar": "https://example.com/avatar.jpg"
  }
}
```

### 10. 更改密码

**接口路径**：`/api/auth/change-password`

**方法**：`POST`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**请求参数**：
```json
{
  "currentPassword": "current_password",
  "newPassword": "new_password"
}
```

**参数说明**：
- `currentPassword`: 当前密码，必填
- `newPassword`: 新密码，必填

**响应**：
```json
{
  "success": true,
  "message": "密码修改成功"
}
```

**错误响应**：
```json
{
  "success": false,
  "message": "密码修改失败",
  "error": {
    "code": "INVALID_CURRENT_PASSWORD",
    "details": "当前密码不正确"
  }
}
```

## 图像生成接口

### 1. 创建图像

**接口路径**：`/api/images/generate`

**方法**：`POST`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**请求参数**：
```json
{
  "prompt": "一只在宇宙中漂浮的小猫，科幻风格",
  "model": "stable-diffusion-xl",
  "width": 1024,
  "height": 1024,
  "numImages": 1,
  "style": "realistic"
}
```

**参数说明**：
- `prompt`: 图像生成提示词，必填
- `model`: 使用的模型，选填，默认为最佳模型
- `width`: 图像宽度，选填，默认1024
- `height`: 图像高度，选填，默认1024
- `numImages`: 生成图像数量，选填，默认1
- `style`: 图像风格，选填

**响应**：
```json
{
  "success": true,
  "message": "图像生成成功",
  "data": {
    "requestId": "gen_789012",
    "images": [
      {
        "imageId": "img_123456",
        "url": "https://example.com/images/img_123456.png",
        "width": 1024,
        "height": 1024
      }
    ]
  }
}
```

### 2. 获取用户生成的图像

**接口路径**：`/api/images/user`

**方法**：`GET`

**请求头**：
```
Authorization: Bearer <jwt_token>
```

**查询参数**：
- `page`: 页码，选填，默认1
- `limit`: 每页数量，选填，默认20

**响应**：
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "imageId": "img_123456",
        "url": "https://example.com/images/img_123456.png",
        "prompt": "一只在宇宙中漂浮的小猫，科幻风格",
        "createdAt": "2023-05-26T09:30:00Z",
        "width": 1024,
        "height": 1024
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

## 错误码说明

| 错误码 | 描述 |
|--------|------|
| INVALID_CREDENTIALS | 邮箱或密码不正确 |
| EMAIL_IN_USE | 邮箱已被注册 |
| UNAUTHORIZED | 未授权访问，令牌无效或已过期 |
| INVALID_TOKEN | 令牌无效或已过期 |
| INVALID_CURRENT_PASSWORD | 当前密码不正确 |
| VALIDATION_ERROR | 请求参数验证失败 |
| SERVER_ERROR | 服务器内部错误 |
| RATE_LIMITED | 请求频率超限 |
| INSUFFICIENT_CREDITS | 用户积分不足 |

## 接口状态码

| 状态码 | 描述 |
|--------|------|
| 200 | 请求成功 |
| 201 | 资源创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权访问 |
| 403 | 访问被禁止 |
| 404 | 资源不存在 |
| 429 | 请求频率过高 |
| 500 | 服务器内部错误 | 