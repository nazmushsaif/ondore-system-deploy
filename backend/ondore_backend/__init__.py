"""Make PyMySQL available through Django's standard MySQL backend."""

import pymysql

pymysql.install_as_MySQLdb()
