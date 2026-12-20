-- Migración 002 · Esquema completo de Latido Social (Historia H10.2)

-- Limpieza de tabla de ejemplo de la plantilla
DROP TABLE IF EXISTS tasks;

-- 1. Tabla USUARIO
CREATE TABLE usuario (
    id            integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        text        NOT NULL CHECK (char_length(nombre) BETWEEN 2 AND 100),
    email         text        NOT NULL UNIQUE CHECK (position('@' IN email) > 1),
    password_hash text        NOT NULL,
    rol           text        NOT NULL DEFAULT 'donante' CHECK (rol IN ('admin', 'organizador', 'donante')),
    creado_en     timestamptz NOT NULL DEFAULT now()
);

-- 2. Tabla CATEGORIA
CREATE TABLE categoria (
    id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre text    NOT NULL UNIQUE CHECK (char_length(nombre) BETWEEN 2 AND 60),
    slug   text    NOT NULL UNIQUE CHECK (char_length(slug) BETWEEN 2 AND 60)
);

-- 3. Tabla CAMPANA
CREATE TABLE campana (
    id              integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organizador_id  integer        NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    titulo          text           NOT NULL CHECK (char_length(titulo) BETWEEN 3 AND 150),
    descripcion     text           NOT NULL CHECK (char_length(descripcion) >= 10),
    meta_monto      numeric(12, 2) NOT NULL CHECK (meta_monto > 0),
    recaudado_monto numeric(12, 2) NOT NULL DEFAULT 0.00 CHECK (recaudado_monto >= 0),
    estado          text           NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa', 'completada', 'cancelada')),
    fecha_limite    date,
    creado_en       timestamptz    NOT NULL DEFAULT now()
);

-- 4. Tabla Intermedia N:M (campana_categorias)
CREATE TABLE campana_categorias (
    campana_id   integer NOT NULL REFERENCES campana(id) ON DELETE CASCADE,
    categoria_id integer NOT NULL REFERENCES categoria(id) ON DELETE CASCADE,
    PRIMARY KEY (campana_id, categoria_id)
);

-- 5. Tabla DONACION
CREATE TABLE donacion (
    id         integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    campana_id integer        NOT NULL REFERENCES campana(id) ON DELETE CASCADE,
    donante_id integer        REFERENCES usuario(id) ON DELETE SET NULL,
    monto      numeric(12, 2) NOT NULL CHECK (monto > 0),
    mensaje    text           CHECK (char_length(mensaje) <= 500),
    es_anonima boolean        NOT NULL DEFAULT false,
    creado_en  timestamptz    NOT NULL DEFAULT now()
);

-- 6. Tabla ACTUALIZACION
CREATE TABLE actualizacion (
    id         integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    campana_id integer     NOT NULL REFERENCES campana(id) ON DELETE CASCADE,
    titulo     text        NOT NULL CHECK (char_length(titulo) BETWEEN 3 AND 150),
    contenido  text        NOT NULL CHECK (char_length(contenido) >= 5),
    creado_en  timestamptz NOT NULL DEFAULT now()
);