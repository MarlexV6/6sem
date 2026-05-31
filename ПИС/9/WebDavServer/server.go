// server.go
package main

import (
    "fmt"
    "log"
    "net/http"
    "os"
    "golang.org/x/net/webdav"
)

type WebDAVServer struct {
    Port     string
    DataDir  string
    Username string
    Password string
}

func NewWebDAVServer(port, dataDir, username, password string) *WebDAVServer {
    return &WebDAVServer{
        Port:     port,
        DataDir:  dataDir,
        Username: username,
        Password: password,
    }
}

// Базовый middleware для аутентификации
func (s *WebDAVServer) authMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if s.Username != "" && s.Password != "" {
            user, pass, ok := r.BasicAuth()
            if !ok || user != s.Username || pass != s.Password {
                w.Header().Set("WWW-Authenticate", `Basic realm="WebDAV"`)
                http.Error(w, "Unauthorized", http.StatusUnauthorized)
                return
            }
        }
        next.ServeHTTP(w, r)
    })
}

// Middleware для логирования запросов
func loggingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Printf("[%s] %s %s", r.Method, r.URL.Path, r.RemoteAddr)
        next.ServeHTTP(w, r)
    })
}

func (s *WebDAVServer) Start() error {
    // Создаем директорию для данных, если её нет
    if err := os.MkdirAll(s.DataDir, 0755); err != nil {
        return fmt.Errorf("failed to create data directory: %v", err)
    }

    // Настраиваем WebDAV обработчик
    webdavHandler := &webdav.Handler{
        Prefix:     "/",
        FileSystem: webdav.Dir(s.DataDir),
        LockSystem: webdav.NewMemLS(),
    }

    // Обработчик с поддержкой всех методов
    mainHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Printf("Method: %s, Path: %s", r.Method, r.URL.Path)

        // Обработка OPTIONS (CORS)
        if r.Method == "OPTIONS" {
            w.Header().Set("DAV", "1, 2")
            w.Header().Set("Allow", "GET, HEAD, POST, PUT, DELETE, MKCOL, COPY, MOVE, OPTIONS, PROPFIND")
            w.Header().Set("Access-Control-Allow-Origin", "*")
            w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, POST, PUT, DELETE, MKCOL, COPY, MOVE, OPTIONS, PROPFIND")
            w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Depth, Destination, Overwrite, If")
            w.WriteHeader(http.StatusOK)
            return
        }

        webdavHandler.ServeHTTP(w, r)
    })

    // Применяем middleware
    handler := s.authMiddleware(loggingMiddleware(mainHandler))

    // Запуск сервера
    addr := ":" + s.Port
    log.Printf("WebDAV server starting on %s", addr)
    log.Printf("Data directory: %s", s.DataDir)

    if s.Username != "" {
        log.Printf("Authentication enabled (user: %s)", s.Username)
    } else {
        log.Println("Warning: No authentication configured")
    }

    // Вывод информации о поддерживаемых методах
    log.Println("Supported methods: GET, PUT, POST, DELETE, MKCOL, COPY, MOVE, OPTIONS, PROPFIND")

    return http.ListenAndServe(addr, handler)
}

func main() {
    // Параметры конфигурации
    port := "3000"
    if envPort := os.Getenv("PORT"); envPort != "" {
        port = envPort
    }

    dataDir := "./data"
    if len(os.Args) > 1 {
        dataDir = os.Args[1]
    }

    username := os.Getenv("WEBDAV_USER")
    password := os.Getenv("WEBDAV_PASS")

    // Если не заданы через переменные окружения, можно использовать значения по умолчанию
    if username == "" {
        username = "user"
    }
    if password == "" {
        password = "1234"
    }

    server := NewWebDAVServer(port, dataDir, username, password)

    log.Println("=== WebDAV Server (GO09_01s) ===")
    if err := server.Start(); err != nil {
        log.Fatal("Server error:", err)
    }
}