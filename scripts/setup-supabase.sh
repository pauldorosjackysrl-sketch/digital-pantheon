#!/bin/bash
#
# setup-supabase.sh - Initial setup for Supabase CLI authentication
# Project: ftjoxqafpchqmbntevmr
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

PROJECT_REF="ftjoxqafpchqmbntevmr"
PASS_ENTRY="supabase/access-token"

# Function to print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${CYAN}[STEP $1]${NC} $2"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_step "1" "Checking prerequisites..."
    
    local missing=()
    
    if ! command_exists supabase; then
        missing+=("supabase")
        print_error "Supabase CLI is not installed."
        echo "  Install it with: npm install -g supabase"
    fi
    
    if ! command_exists pass; then
        missing+=("pass")
        print_error "pass (password store) is not installed."
        echo "  Install it with: sudo apt-get install pass"
    fi
    
    if ! command_exists gpg; then
        missing+=("gpg")
        print_error "GnuPG is not installed."
        echo "  Install it with: sudo apt-get install gnupg"
    fi
    
    if [ ${#missing[@]} -gt 0 ]; then
        echo ""
        print_error "Please install the missing tools and run this script again."
        exit 1
    fi
    
    print_success "All prerequisites are installed"
}

# Check if pass is initialized
check_pass_initialized() {
    print_step "2" "Checking password store..."
    
    if ! pass ls >/dev/null 2>&1; then
        print_warning "Password store is not initialized."
        echo ""
        echo "You need to initialize pass with a GPG key first."
        echo ""
        echo "To initialize pass:"
        echo "  1. List your GPG keys: gpg --list-secret-keys --keyid-format LONG"
        echo "  2. Initialize pass:    pass init <GPG_KEY_ID>"
        echo ""
        echo "For more help: https://www.passwordstore.org/"
        exit 1
    fi
    
    print_success "Password store is initialized"
}

# Instructions for getting token
show_token_instructions() {
    echo ""
    echo "========================================"
    echo "  Getting Your Supabase Access Token"
    echo "========================================"
    echo ""
    echo "Follow these steps:"
    echo ""
    echo "  1. Go to: https://app.supabase.com/account/tokens"
    echo "  2. Click 'Generate New Token'"
    echo "  3. Give it a name (e.g., 'CLI Access')"
    echo "  4. Copy the token (starts with 'sbp_')"
    echo "  5. Paste it below when prompted"
    echo ""
    echo "  ⚠️  IMPORTANT: The token will only be shown once!"
    echo ""
    echo "========================================"
    echo ""
}

# Store token in pass
store_token() {
    print_step "3" "Storing access token in pass..."
    
    show_token_instructions
    
    # Check if token already exists
    if pass show "$PASS_ENTRY" >/dev/null 2>&1; then
        print_warning "A token already exists in pass ($PASS_ENTRY)"
        read -p "Do you want to replace it? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "Keeping existing token"
            return 0
        fi
    fi
    
    # Prompt for token
    echo "Paste your Supabase access token (starts with 'sbp_'):"
    read -s TOKEN
    echo
    
    # Validate token format
    if [[ ! $TOKEN =~ ^sbp_[a-zA-Z0-9]+$ ]]; then
        print_error "Invalid token format. Token should start with 'sbp_'"
        exit 1
    fi
    
    # Store in pass
    echo "$TOKEN" | pass insert -m "$PASS_ENTRY"
    
    print_success "Token stored successfully in pass ($PASS_ENTRY)"
}

# Link the project
link_project() {
    print_step "4" "Linking to Supabase project..."
    
    # Change to script directory (project root)
    cd "$(dirname "$0")/../.." || exit 1
    
    # Check if already linked
    if [ -f "supabase/config.toml" ]; then
        if grep -q "project_id = \"$PROJECT_REF\"" supabase/config.toml 2>/dev/null; then
            print_success "Project is already linked to $PROJECT_REF"
            return 0
        else
            print_warning "A different project is linked. Re-linking..."
        fi
    fi
    
    # Get token from pass
    local token
    token=$(pass show "$PASS_ENTRY")
    export SUPABASE_ACCESS_TOKEN="$token"
    
    print_info "Linking to project: $PROJECT_REF"
    
    if ! supabase link --project-ref "$PROJECT_REF"; then
        print_error "Failed to link project"
        echo ""
        echo "Please check:"
        echo "  - Your access token is valid and not expired"
        echo "  - You have access to project: $PROJECT_REF"
        echo "  - Your network connection is working"
        exit 1
    fi
    
    print_success "Project linked successfully!"
}

# Test the setup
test_setup() {
    print_step "5" "Testing setup..."
    
    # Get token from pass
    local token
    token=$(pass show "$PASS_ENTRY")
    export SUPABASE_ACCESS_TOKEN="$token"
    
    print_info "Testing database connection..."
    
    if ! supabase db dump --data-only --dry-run >/dev/null 2>&1; then
        print_warning "Could not verify database connection (this is normal if no tables exist yet)"
    else
        print_success "Database connection successful"
    fi
    
    print_success "Setup verification complete"
}

# Show next steps
show_next_steps() {
    echo ""
    echo "========================================"
    echo "  ✅ Setup Complete!"
    echo "========================================"
    echo ""
    echo "You can now:"
    echo ""
    echo "  1. Apply migrations:"
    echo "     ./scripts/apply-migrations.sh"
    echo ""
    echo "  2. Pull database changes:"
    echo "     supabase db pull"
    echo ""
    echo "  3. Start local Supabase:"
    echo "     supabase start"
    echo ""
    echo "  4. View Supabase dashboard:"
    echo "     https://app.supabase.com/project/$PROJECT_REF"
    echo ""
    echo "========================================"
}

# Main execution
main() {
    echo "========================================"
    echo "  Supabase CLI Setup"
    echo "  Project: $PROJECT_REF"
    echo "========================================"
    echo ""
    
    check_prerequisites
    check_pass_initialized
    store_token
    link_project
    test_setup
    show_next_steps
}

# Run main function
main "$@"
