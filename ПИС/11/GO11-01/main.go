package main

import (
    celebrity_lib "GO11-01/GO11-01lib"
    "fmt"
    "net/http"
    
    "github.com/gorilla/mux"
)

func main() {
    if err := celebrity_lib.InitDB(); err != nil {
        fmt.Println("Error connecting to database:", err)
        return
    }
    defer celebrity_lib.CloseDB()

    r := mux.NewRouter()
    
    // Добавляем middleware для CORS и логирования
    r.Use(corsMiddleware)
    r.Use(loggingMiddleware)

    // API endpoints
    r.HandleFunc("/openapi.json", celebrity_lib.OpenAPIHandler).Methods(http.MethodGet, http.MethodOptions)
    r.HandleFunc("/Celebrities/All", celebrity_lib.GetAllCelebrities).Methods(http.MethodGet, http.MethodOptions)
    r.HandleFunc("/Celebrities/{id:[0-9]+}", celebrity_lib.GetCelebrityById).Methods(http.MethodGet, http.MethodOptions)
    r.HandleFunc("/Celebrities", celebrity_lib.PostCelebrity).Methods(http.MethodPost, http.MethodOptions)
    r.HandleFunc("/Celebrities/{id:[0-9]+}", celebrity_lib.PutCelebrity).Methods(http.MethodPut, http.MethodOptions)
    r.HandleFunc("/Celebrities/{id:[0-9]+}", celebrity_lib.DeleteCelebrity).Methods(http.MethodDelete, http.MethodOptions)

    // Swagger UI handler - упрощенная версия
    r.HandleFunc("/swagger", func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Content-Type", "text/html")
        html := `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Celebrities API - Swagger UI</title>
    <link rel="stylesheet" type="text/css" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.10.5/swagger-ui.css">
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.10.5/swagger-ui-bundle.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.10.5/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const ui = SwaggerUIBundle({
                url: "http://localhost:3000/openapi.json",
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout"
            });
            window.ui = ui;
        };
    </script>
</body>
</html>`
        fmt.Fprint(w, html)
    }).Methods("GET")

    fmt.Println("Server started at http://localhost:3000/Celebrities/All")
    fmt.Println("Swagger UI: http://localhost:3000/swagger")
    fmt.Println("OpenAPI: http://localhost:3000/openapi.json")
    
    if err := http.ListenAndServe("localhost:3000", r); err != nil {
        fmt.Println("Server error:", err)
    }
}

// Middleware для CORS
func corsMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, Authorization")
        
        if r.Method == "OPTIONS" {
            w.WriteHeader(http.StatusOK)
            return
        }
        
        next.ServeHTTP(w, r)
    })
}

// Middleware для логирования
func loggingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        fmt.Printf("%s %s %s\n", r.Method, r.URL.Path, r.RemoteAddr)
        next.ServeHTTP(w, r)
    })
}