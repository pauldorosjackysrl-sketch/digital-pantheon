#!/bin/bash
#
# apply-migrations.sh - Apply Supabase migrations to the project
# Project: ftjoxqafpchqmbntevmr
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."
    
    if ! command_exists supabase; then
        print_error "Supabase CLI is not installed."
        echo "  Install it with: npm install -g supabase"
        exit 1
    fi
    
    if ! command_exists pass; then
        print_error "pass (password store) is not installed."
        echo "  Install it with: sudo apt-get install pass"
        exit 1
    fi
    
    print_success "Prerequisites check passed"
}

# Get access token from environment or pass
get_access_token() {
    print_info "Looking for Supabase access token..."
    
    # Check environment variable first
    if [ -n "$SUPABASE_ACCESS_TOKEN" ]; then
        print_success "Found SUPABASE_ACCESS_TOKEN in environment"
        export SUPABASE_ACCESS_TOKEN
        return 0
    fi
    
    # Try to get from pass
    if pass show "$PASS_ENTRY" >/dev/null 2>&1; then
        SUPABASE_ACCESS_TOKEN=$(pass show "$PASS_ENTRY")
        export SUPABASE_ACCESS_TOKEN
        print_success "Retrieved access token from pass ($PASS_ENTRY)"
        return 0
    fi
    
    print_error "No access token found!"
    echo ""
    echo "To fix this, either:"
    echo "  1. Set the environment variable: export SUPABASE_ACCESS_TOKEN='your-token'"
    echo "  2. Store it in pass: pass insert $PASS_ENTRY"
    echo "  3. Run ./setup-supabase.sh to set up the token"
    echo ""
    echo "Get your token at: https://app.supabase.com/account/tokens"
    exit 1
}

# Check if project is already linked
check_linked() {
    print_info "Checking if project is linked..."
    
    if [ -f "supabase/config.toml" ]; then
        if grep -q "project_id = \"$PROJECT_REF\"" supabase/config.toml 2>/dev/null; then
            print_success "Project is already linked to $PROJECT_REF"
            return 0
        fi
    fi
    
    print_warning "Project is not linked"
    return 1
}

# Link the project
link_project() {
    print_info "Linking to project: $PROJECT_REF"
    
    if ! supabase link --project-ref "$PROJECT_REF"; then
        print_error "Failed to link project"
        echo "  Please check:"
        echo "    - Your access token has the required permissions"
        echo "    - The project reference is correct: $PROJECT_REF"
        echo "    - You have network connectivity"
        exit 1
    fi
    
    print_success "Project linked successfully"
}

# Apply migrations
apply_migrations() {
    print_info "Applying migrations..."
    
    if ! supabase db push; then
        print_error "Migration failed!"
        echo ""
        echo "Common issues:"
        echo "  - Migration conflicts with existing data"
        echo "  - Syntax errors in SQL files"
        echo "  - Database is locked or unreachable"
        echo ""
        echo "Check the error output above for details."
        exit 1
    fi
    
    print_success "Migrations applied successfully!"
}

# Main execution
main() {
    echo "========================================"
    echo "  Supabase Migration Tool"
    echo "  Project: $PROJECT_REF"
    echo "========================================"
    echo ""
    
    # Change to script directory (project root)
    cd "$(dirname "$0")/../.." || exit 1
    
    check_prerequisites
    get_access_token
    
    if ! check_linked; then
        link_project
    fi
    
    apply_migrations
    
    echo ""
    echo "========================================"
    print_success "All migrations applied successfully!"
    echo "========================================"
}

# Run main function
main "$@"
