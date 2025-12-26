#!/bin/bash

#############################################################################
# Universal Stat Collector - Automated Deployment Script
# This script automates the deployment process on Linux servers
#############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/opt/universal-stat-collector"
APP_USER="usc-app"
DB_NAME="universal_stat_collector"
DB_USER="usc_user"
NODE_VERSION="18"

# Functions
print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root"
        exit 1
    fi
}

check_command() {
    if ! command -v $1 &> /dev/null; then
        return 1
    fi
    return 0
}

# Phase 1: System Preparation
phase_system_preparation() {
    print_header "Phase 1: System Preparation"
    
    print_warning "Updating system packages..."
    yum update
    yum upgrade -y
    print_success "System packages updated"
}

# Phase 2: Install Dependencies
phase_install_dependencies() {
    print_header "Phase 2: Installing Dependencies"
    
    # Install Node.js
    if ! check_command node; then
        print_warning "Installing Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
        yum install -y nodejs
        print_success "Node.js installed"
    else
        print_success "Node.js already installed: $(node --version)"
    fi
    
    # Install MySQL
    if ! check_command mysql; then
        print_warning "Installing MySQL Server..."
        yum install -y mysql-server
        print_success "MySQL Server installed"
    else
        print_success "MySQL Server already installed"
    fi
    
    # Install Nginx
    if ! check_command nginx; then
        print_warning "Installing Nginx..."
        yum install -y nginx
        print_success "Nginx installed"
    else
        print_success "Nginx already installed"
    fi
    
    # Install Git
    if ! check_command git; then
        print_warning "Installing Git..."
        yum install -y git
        print_success "Git installed"
    else
        print_success "Git already installed"
    fi
    
    # Install PM2
    if ! npm list -g pm2 &> /dev/null; then
        print_warning "Installing PM2..."
        npm install -g pm2
        print_success "PM2 installed"
    else
        print_success "PM2 already installed"
    fi
    
    # Install other utilities
    yum install -y htop iotop curl wget nano
    print_success "All dependencies installed"
}

# Phase 3: Create Application User
phase_create_user() {
    print_header "Phase 3: Creating Application User"
    
    if ! id "$APP_USER" &>/dev/null; then
        print_warning "Creating user: $APP_USER"
        useradd -m -s /bin/bash $APP_USER
        print_success "User created: $APP_USER"
    else
        print_success "User already exists: $APP_USER"
    fi
}

# Phase 4: Setup Database
phase_setup_database() {
    print_header "Phase 4: Setting Up Database"
    
    # Check if database already exists
    if mysql -u root -e "USE $DB_NAME" 2>/dev/null; then
        print_warning "Database already exists: $DB_NAME"
    else
        print_warning "Creating database: $DB_NAME"
        
        # Generate random password
        DB_PASSWORD=$(openssl rand -base64 32)
        
        # Create database and user
        mysql -u root <<EOF
CREATE DATABASE $DB_NAME;
CREATE USER '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
EOF
        
        print_success "Database created: $DB_NAME"
        print_success "Database user created: $DB_USER"
        echo -e "${YELLOW}Database Password: $DB_PASSWORD${NC}"
        echo -e "${YELLOW}Save this password securely!${NC}"
        
        # Save credentials to file
        echo "DB_NAME=$DB_NAME" > /tmp/db_credentials.txt
        echo "DB_USER=$DB_USER" >> /tmp/db_credentials.txt
        echo "DB_PASSWORD=$DB_PASSWORD" >> /tmp/db_credentials.txt
        chmod 600 /tmp/db_credentials.txt
        print_success "Credentials saved to /tmp/db_credentials.txt"
    fi
}

# Phase 5: Setup Application Directory
phase_setup_application() {
    print_header "Phase 5: Setting Up Application Directory"
    
    if [ ! -d "$APP_DIR" ]; then
        print_warning "Creating application directory: $APP_DIR"
        mkdir -p $APP_DIR
        chown $APP_USER:$APP_USER $APP_DIR
        print_success "Application directory created"
    else
        print_success "Application directory already exists"
    fi
    
    # Check if application files exist
    if [ ! -f "$APP_DIR/package.json" ]; then
        print_warning "Application files not found in $APP_DIR"
        print_warning "Please upload the application files to $APP_DIR"
        print_warning "You can use: scp -r ./universal-stat-collector/* user@server:$APP_DIR/"
        return 1
    fi
    
    print_success "Application files found"
}

# Phase 6: Install Node Dependencies
phase_install_dependencies_node() {
    print_header "Phase 6: Installing Node Dependencies"
    
    cd $APP_DIR
    
    print_warning "Installing npm packages..."
    sudo -u $APP_USER npm install
    print_success "Node dependencies installed"
}

# Phase 7: Configure Environment
phase_configure_environment() {
    print_header "Phase 7: Configuring Environment"
    
    if [ ! -f "$APP_DIR/.env" ]; then
        print_warning "Creating .env file..."
        
        # Generate JWT secret
        JWT_SECRET=$(openssl rand -base64 32)
        
        # Read database credentials
        source /tmp/db_credentials.txt
        
        # Create .env file
        cat > $APP_DIR/.env <<EOF
# Database Configuration
DATABASE_URL=mysql://$DB_USER:$DB_PASSWORD@localhost:3306/$DB_NAME

# Application Settings
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# JWT Secret
JWT_SECRET=$JWT_SECRET

# OAuth Configuration (optional)
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Owner Information
OWNER_NAME=Administrator
OWNER_OPEN_ID=admin-id

# API Keys (optional)
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.manus.im

# Frontend Configuration
VITE_APP_TITLE=Universal Stat Collector
VITE_APP_LOGO=/logo.png
VITE_FRONTEND_FORGE_API_KEY=your-frontend-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# Analytics (optional)
VITE_ANALYTICS_WEBSITE_ID=your-website-id
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
EOF
        
        chown $APP_USER:$APP_USER $APP_DIR/.env
        chmod 600 $APP_DIR/.env
        print_success ".env file created"
    else
        print_warning ".env file already exists"
    fi
}

# Phase 8: Build Application
phase_build_application() {
    print_header "Phase 8: Building Application"
    
    cd $APP_DIR
    
    print_warning "Building frontend..."
    sudo -u $APP_USER npm run build
    print_success "Frontend build completed"
}

# Phase 9: Run Database Migrations
phase_database_migrations() {
    print_header "Phase 9: Running Database Migrations"
    
    cd $APP_DIR
    
    print_warning "Running migrations..."
    sudo -u $APP_USER npm run db:push
    print_success "Database migrations completed"
}

# Phase 10: Configure Nginx
phase_configure_nginx() {
    print_header "Phase 10: Configuring Nginx"
    
    print_warning "Creating Nginx configuration..."
    
    cat > /etc/nginx/sites-available/universal-stat-collector <<'EOF'
upstream usc_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    listen [::]:80;
    
    server_name _;
    
    # Static files (frontend build)
    location / {
        root /opt/universal-stat-collector/dist;
        try_files $uri $uri/ /index.html;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    
    # API endpoints
    location /api {
        proxy_pass http://usc_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }
    
    # Health check endpoint
    location /health {
        proxy_pass http://usc_backend;
        access_log off;
    }
    
    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }
}
EOF
    
    # Enable site
    ln -sf /etc/nginx/sites-available/universal-stat-collector \
           /etc/nginx/sites-enabled/universal-stat-collector
    
    # Remove default site
    rm -f /etc/nginx/sites-enabled/default
    
    # Test configuration
    if nginx -t; then
        print_success "Nginx configuration valid"
    else
        print_error "Nginx configuration invalid"
        return 1
    fi
    
    # Restart Nginx
    systemctl restart nginx
    print_success "Nginx configured and restarted"
}

# Phase 11: Start Application
phase_start_application() {
    print_header "Phase 11: Starting Application"
    
    cd $APP_DIR
    
    print_warning "Starting application with PM2..."
    sudo -u $APP_USER pm2 start "npm start" --name "usc-app"
    
    # Save PM2 configuration
    sudo -u $APP_USER pm2 save
    
    # Enable PM2 startup
    pm2 startup -u $APP_USER --hp /home/$APP_USER
    
    print_success "Application started with PM2"
    
    # Wait for application to start
    sleep 3
    
    # Check if application is running
    if pm2 list | grep -q "usc-app"; then
        print_success "Application is running"
    else
        print_error "Application failed to start"
        pm2 logs usc-app
        return 1
    fi
}

# Phase 12: Configure Firewall
phase_configure_firewall() {
    print_header "Phase 12: Configuring Firewall"
    
    print_warning "Configuring UFW firewall..."
    
    # Enable UFW
    ufw --force enable
    
    # Allow SSH
    ufw allow 22/tcp
    
    # Allow HTTP
    ufw allow 80/tcp
    
    # Allow HTTPS
    ufw allow 443/tcp
    
    print_success "Firewall configured"
    ufw status
}

# Phase 13: Verification
phase_verification() {
    print_header "Phase 13: Verification"
    
    print_warning "Verifying installation..."
    
    # Check Node.js
    if check_command node; then
        print_success "Node.js: $(node --version)"
    else
        print_error "Node.js not found"
    fi
    
    # Check MySQL
    if check_command mysql; then
        print_success "MySQL: installed"
    else
        print_error "MySQL not found"
    fi
    
    # Check Nginx
    if systemctl is-active --quiet nginx; then
        print_success "Nginx: running"
    else
        print_error "Nginx: not running"
    fi
    
    # Check application
    if pm2 list | grep -q "usc-app"; then
        print_success "Application: running"
    else
        print_error "Application: not running"
    fi
    
    # Check port 3000
    if netstat -tlnp 2>/dev/null | grep -q ":3000"; then
        print_success "Port 3000: listening"
    else
        print_warning "Port 3000: not listening"
    fi
}

# Phase 14: Display Summary
phase_summary() {
    print_header "Deployment Summary"
    
    echo -e "${GREEN}✓ Deployment completed successfully!${NC}"
    echo ""
    echo -e "${BLUE}Application Details:${NC}"
    echo "  Application Directory: $APP_DIR"
    echo "  Application User: $APP_USER"
    echo "  Database Name: $DB_NAME"
    echo "  Database User: $DB_USER"
    echo ""
    echo -e "${BLUE}Access Information:${NC}"
    echo "  Web UI: http://$(hostname -I | awk '{print $1}')"
    echo "  Default Username: admin"
    echo "  Default Password: admin123"
    echo ""
    echo -e "${BLUE}Useful Commands:${NC}"
    echo "  View status: pm2 status"
    echo "  View logs: pm2 logs usc-app"
    echo "  Restart app: pm2 restart usc-app"
    echo "  Stop app: pm2 stop usc-app"
    echo "  Start app: pm2 start usc-app"
    echo ""
    echo -e "${YELLOW}Next Steps:${NC}"
    echo "  1. Configure your domain name"
    echo "  2. Setup SSL certificate (Let's Encrypt)"
    echo "  3. Change default password"
    echo "  4. Configure backup strategy"
    echo "  5. Setup monitoring and alerting"
    echo ""
}

# Main execution
main() {
    print_header "Universal Stat Collector - Deployment Script"
    
    check_root
    
    phase_system_preparation
    phase_install_dependencies
    phase_create_user
    phase_setup_database
    phase_setup_application || exit 1
    phase_install_dependencies_node
    phase_configure_environment
    phase_build_application
    phase_database_migrations
    phase_configure_nginx
    phase_start_application
    phase_configure_firewall
    phase_verification
    phase_summary
}

# Run main function
main
