# Security

Keep Firebase service-account keys, JWT secrets and Wi-Fi credentials outside version control. Rotate any credential that has been exposed. Use a dedicated development Firebase project and restrict service-account permissions.

The ESP32 HTTP control endpoints lack application authentication. Restrict access to a trusted local network and avoid public port forwarding. The backend requires a bearer token for protected routes. Review role enforcement and resource isolation before production deployment.

Report vulnerabilities through a private GitHub security channel if available. Otherwise request a private contact route without including secrets or exploit details.
