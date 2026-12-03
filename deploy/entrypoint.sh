#!/bin/sh
#
#  ╔══════════════════════════════════════════════════════════════════╗
#  ║                                                                  ║
#  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
#  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
#  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
#  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
#  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
#  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
#  ║                                                                  ║
#  ║                            HYDRO GRID                            ║
#  ║                                                                  ║
#  ╠══════════════════════════════════════════════════════════════════╣
#  ║                                                                  ║
#  ║  AUTHOR     : Manu Bharadwaj                                     ║
#  ║  GITHUB     : https://github.com/Manu577228                      ║
#  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
#  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
#  ║  DEPLOYMENT : https://hydrogrid-response.vercel.app/             ║
#  ║                                                                  ║
#  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
#  ║                                                                  ║
#  ╚══════════════════════════════════════════════════════════════════╝
#

set -eu

if [ -n "${HYDROGRID_DATABASE_URL:-}" ]; then
  # Render provides credentials in this URI. Hikari receives them through separate variables.
  export SPRING_DATASOURCE_URL="jdbc:postgresql://${HYDROGRID_DATABASE_URL##*@}"
  unset HYDROGRID_DATABASE_URL
fi

exec java -jar /app/hydrogrid.jar

