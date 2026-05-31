package main

import (
    "log"
    "net/http"
    "golang.org/x/net/webdav"
)

func main() {
    handler := &webdav.Handler{
        Prefix:     "/",
        FileSystem: webdav.Dir("./data"),
        LockSystem: webdav.NewMemLS(), // Исправлено: NewMemLS() вместо NewMemLSS()
    }

    log.Println("webDAV server on :3000")
    err := http.ListenAndServe(":3000", handler)
    if err != nil {
        log.Fatal(err)
    }
}