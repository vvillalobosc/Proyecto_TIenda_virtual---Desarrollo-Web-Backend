# PostgreSQL en Kubernetes (Minikube)

Esta configuración despliega **solo PostgreSQL** en Minikube. El backend y el frontend continúan ejecutándose localmente; no necesitas construir imágenes de la tienda para esta práctica.

El clúster activo usa el contexto `minikube`. Compruébalo desde cualquier carpeta:

```powershell
kubectl config current-context
kubectl get nodes
```

El contexto debe ser `minikube` y el nodo debe aparecer como `Ready`. Si PowerShell no encuentra el comando `minikube`, abre una terminal nueva o invoca `C:\Program Files\Kubernetes\Minikube\minikube.exe`.

## Desplegar PostgreSQL por primera vez

Ejecuta estos comandos desde la raíz del repositorio. El primer manifiesto crea el namespace `klukstore` y su configuración:

```powershell
kubectl apply -f ".\Backend-Nest- Mi_tienda_virtual\k8s\00-namespace-config.yaml"
```

Crea un Secret que contenga solamente la contraseña de PostgreSQL. Ingresa la misma contraseña que utiliza el backend en su `.env`:

```powershell
$securePassword = Read-Host "Contraseña de PostgreSQL" -AsSecureString
$dbPassword = [System.Net.NetworkCredential]::new("", $securePassword).Password
kubectl create secret generic klukstore-secrets --namespace klukstore "--from-literal=DB_PASSWORD=$dbPassword" --dry-run=client -o yaml | kubectl apply -f -
Remove-Variable securePassword, dbPassword
```

Ahora crea el StatefulSet, el Service y el volumen persistente:

```powershell
kubectl apply -f ".\Backend-Nest- Mi_tienda_virtual\k8s\01-postgres.yaml"
kubectl rollout status --namespace klukstore statefulset/postgres --timeout=180s
```

Si PostgreSQL ya está desplegado y `postgres-0` aparece `Running`, **no necesitas repetir la creación del Secret ni restaurar la base** para observarlo. Cambiar el Secret por sí solo tampoco cambia la contraseña de un usuario PostgreSQL que ya fue creado.

## Comprobar el estado

```powershell
kubectl get pods,services,pvc --namespace klukstore
kubectl exec --namespace klukstore postgres-0 -- pg_isready -U postgres -d KLukStoreDB
kubectl logs --namespace klukstore postgres-0
```

Un estado correcto muestra el pod `postgres-0` como `Running`, el PVC como `Bound` y el mensaje `accepting connections` de `pg_isready`.

Para una vista gráfica, abre el Dashboard de Minikube:

```powershell
& 'C:\Program Files\Kubernetes\Minikube\minikube.exe' dashboard
```

En el Dashboard selecciona el namespace `klukstore` y revisa **Workloads → Pods**, **Services** y **Storage → PersistentVolumeClaims**.

## Conectar el backend local

El Service `postgres` solo se resuelve dentro de Kubernetes. Para que el backend que corre en Windows llegue a la base, abre otra terminal y mantén activo este túnel:

```powershell
kubectl port-forward --namespace klukstore service/postgres 5434:5432
```

En el `.env` del backend usa:

```env
DB_HOST=127.0.0.1
DB_PORT=5434
```

Reinicia el backend después de cambiar `.env`. Si usas PostgreSQL de Docker Compose en vez de Minikube, la configuración habitual es `DB_HOST=localhost` y `DB_PORT=5433`. No uses ambos puertos como si fueran la misma base.

## Datos y persistencia

El volumen de Kubernetes es independiente de `Backend-Nest- Mi_tienda_virtual/postgres`, que pertenece a Docker Compose. Crear PostgreSQL en Kubernetes **no copia automáticamente** los registros de Compose. Si la tarea solo pide demostrar Kubernetes, no necesitas migrar datos. Si sí debes conservar los registros, primero respalda la base de Compose y realiza una restauración controlada en la base destino; conserva el respaldo y la carpeta original.

No elimines el PVC ni el clúster Minikube si necesitas conservar la base de Kubernetes. Este manifiesto es para desarrollo local, no para producción.
