// main_client.go
package main

import (
    "bytes"
    "crypto/tls"
    "fmt"
    "io"
    "net/http"
    "os"
    "strings"
)

type WebDAVClient struct {
    BaseURL   string
    Username  string
    Password  string
    HttpClient *http.Client
}

func NewWebDAVClient(baseURL, username, password string) *WebDAVClient {
    return &WebDAVClient{
        BaseURL:  strings.TrimSuffix(baseURL, "/"),
        Username: username,
        Password: password,
        HttpClient: &http.Client{
            Transport: &http.Transport{
                TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
            },
        },
    }
}

func (c *WebDAVClient) doRequest(method, path string, body io.Reader, extraHeaders map[string]string) (*http.Response, error) {
    url := c.BaseURL + "/" + strings.TrimPrefix(path, "/")
    req, err := http.NewRequest(method, url, body)
    if err != nil {
        return nil, err
    }

    if c.Username != "" && c.Password != "" {
        req.SetBasicAuth(c.Username, c.Password)
    }

    for key, value := range extraHeaders {
        req.Header.Set(key, value)
    }

    return c.HttpClient.Do(req)
}

// MKCOL - создать директорию
func (c *WebDAVClient) Mkcol(path string) error {
    resp, err := c.doRequest("MKCOL", path, nil, nil)
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode == http.StatusCreated || resp.StatusCode == http.StatusMethodNotAllowed {
        return nil
    }
    if resp.StatusCode == http.StatusConflict {
        return fmt.Errorf("directory already exists")
    }
    if resp.StatusCode == http.StatusUnauthorized {
        return fmt.Errorf("authentication failed")
    }
    return fmt.Errorf("failed to create directory: %s", resp.Status)
}

// PUT - создать/записать файл
func (c *WebDAVClient) Put(localPath, remotePath string) error {
    data, err := os.ReadFile(localPath)
    if err != nil {
        return fmt.Errorf("failed to read file: %v", err)
    }

    resp, err := c.doRequest("PUT", remotePath, bytes.NewReader(data), map[string]string{
        "Content-Type": "application/octet-stream",
    })
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode == http.StatusCreated || resp.StatusCode == http.StatusOK {
        return nil
    }
    return fmt.Errorf("failed to upload file: %s", resp.Status)
}

// GET - прочитать/скачать файл
func (c *WebDAVClient) Get(remotePath, localPath string) error {
    resp, err := c.doRequest("GET", remotePath, nil, nil)
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode != http.StatusOK {
        return fmt.Errorf("failed to get file: %s", resp.Status)
    }

    data, err := io.ReadAll(resp.Body)
    if err != nil {
        return err
    }

    return os.WriteFile(localPath, data, 0644)
}

// COPY - копировать файл
func (c *WebDAVClient) Copy(srcPath, dstPath string) error {
    resp, err := c.doRequest("COPY", srcPath, nil, map[string]string{
        "Destination": c.BaseURL + "/" + strings.TrimPrefix(dstPath, "/"),
        "Overwrite":   "T",
    })
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode == http.StatusCreated || resp.StatusCode == http.StatusOK || resp.StatusCode == http.StatusNoContent {
        return nil
    }
    return fmt.Errorf("failed to copy file: %s", resp.Status)
}

// MOVE - переместить файл
func (c *WebDAVClient) Move(srcPath, dstPath string) error {
    resp, err := c.doRequest("MOVE", srcPath, nil, map[string]string{
        "Destination": c.BaseURL + "/" + strings.TrimPrefix(dstPath, "/"),
        "Overwrite":   "T",
    })
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode == http.StatusCreated || resp.StatusCode == http.StatusOK || resp.StatusCode == http.StatusNoContent {
        return nil
    }
    return fmt.Errorf("failed to move file: %s", resp.Status)
}

// DELETE - удалить файл или директорию
func (c *WebDAVClient) Delete(path string) error {
    resp, err := c.doRequest("DELETE", path, nil, nil)
    if err != nil {
        return err
    }
    defer resp.Body.Close()

    if resp.StatusCode == http.StatusOK || resp.StatusCode == http.StatusNoContent {
        return nil
    }
    return fmt.Errorf("failed to delete: %s", resp.Status)
}

func main() {
    if len(os.Args) < 2 {
        fmt.Println("Usage:")
        fmt.Println("  mkcol <path>        - create directory")
        fmt.Println("  put <local> <remote> - upload file")
        fmt.Println("  get <remote> <local> - download file")
        fmt.Println("  copy <src> <dst>    - copy file")
        fmt.Println("  move <src> <dst>    - move file")
        fmt.Println("  delete <path>       - delete file/directory")
        os.Exit(1)
    }

    client := NewWebDAVClient("http://localhost:25006", "", "")

    switch os.Args[1] {
    case "mkcol":
        if len(os.Args) < 3 {
            fmt.Println("Usage: mkcol <path>")
            os.Exit(1)
        }
        err := client.Mkcol(os.Args[2])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("Directory created:", os.Args[2])

    case "put":
        if len(os.Args) < 4 {
            fmt.Println("Usage: put <local> <remote>")
            os.Exit(1)
        }
        err := client.Put(os.Args[2], os.Args[3])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("File uploaded:", os.Args[2], "->", os.Args[3])

    case "get":
        if len(os.Args) < 4 {
            fmt.Println("Usage: get <remote> <local>")
            os.Exit(1)
        }
        err := client.Get(os.Args[2], os.Args[3])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("File downloaded:", os.Args[2], "->", os.Args[3])

    case "copy":
        if len(os.Args) < 4 {
            fmt.Println("Usage: copy <src> <dst>")
            os.Exit(1)
        }
        err := client.Copy(os.Args[2], os.Args[3])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("File copied:", os.Args[2], "->", os.Args[3])

    case "move":
        if len(os.Args) < 4 {
            fmt.Println("Usage: move <src> <dst>")
            os.Exit(1)
        }
        err := client.Move(os.Args[2], os.Args[3])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("File moved:", os.Args[2], "->", os.Args[3])

    case "delete":
        if len(os.Args) < 3 {
            fmt.Println("Usage: delete <path>")
            os.Exit(1)
        }
        err := client.Delete(os.Args[2])
        if err != nil {
            fmt.Println("Error:", err)
            os.Exit(1)
        }
        fmt.Println("Deleted:", os.Args[2])

    default:
        fmt.Println("Unknown command:", os.Args[1])
    }
}