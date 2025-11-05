"""
Setup configuration for the Data Service Client library
"""

from setuptools import setup, find_packages

setup(
    name="data-service-client",
    version="1.0.0",
    description="Reusable Python client for the .NET Data Service API",
    author="Architecture Demo",
    packages=find_packages(),
    python_requires=">=3.11",
    install_requires=[
        "httpx>=0.26.0",
        "pydantic[email]>=2.5.3",
    ],
    classifiers=[
        "Development Status :: 4 - Beta",
        "Intended Audience :: Developers",
        "Programming Language :: Python :: 3.11",
    ],
)
