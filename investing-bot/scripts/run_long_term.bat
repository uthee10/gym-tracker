@echo off
cd /d "%~dp0\.."
py -3.12 -m long_term.bot >> logs\task_scheduler.log 2>&1
