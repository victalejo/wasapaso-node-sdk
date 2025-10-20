#!/bin/bash
# Comandos para conectar y publicar en GitHub
# Ejecuta estos comandos después de crear el repositorio en GitHub

# OPCIÓN 1: Si creaste el repo en la organización wasapaso
# URL: https://github.com/wasapaso/sdk

cd "V:\API working\wasapaso\sdk"
git remote add origin https://github.com/wasapaso/sdk.git
git branch -M main
git push -u origin main

# OPCIÓN 2: Si creaste el repo en tu cuenta personal
# Reemplaza TU_USUARIO con tu nombre de usuario
# URL: https://github.com/TU_USUARIO/wasapaso-sdk

# cd "V:\API working\wasapaso\sdk"
# git remote add origin https://github.com/TU_USUARIO/wasapaso-sdk.git
# git branch -M main
# git push -u origin main
