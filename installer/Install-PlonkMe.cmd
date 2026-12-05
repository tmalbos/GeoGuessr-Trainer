@echo off
title PlonkMe installer
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/tmalbos/PlonkMe/releases/latest/download/install.ps1 | iex"
