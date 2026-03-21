// Verify Supabase tables were created successfully
// Run: node verify-tables.js

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://rwbdfnwtkabiywqpjvse.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!supabaseKey) {
  console.error('❌ Error: SUPABASE_SERVICE_ROLE_KEY environment variable is required');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyTables() {
  console.log('🔍 Verifying Pantheon tables...\n');
  
  const tables = ['agents', 'projects', 'tasks', 'task_activities'];
  const results = [];
  
  for (const table of tables) {
    try {
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ ${table}: ${error.message}`);
        results.push({ table, status: 'error', error: error.message });
      } else {
        const { count: rowCount } = await supabase.from(table).select('*', { count: 'exact' });
        console.log(`✅ ${table}: Table exists (${rowCount || 0} rows)`);
        results.push({ table, status: 'ok', rows: rowCount || 0 });
      }
    } catch (err) {
      console.log(`❌ ${table}: ${err.message}`);
      results.push({ table, status: 'error', error: err.message });
    }
  }
  
  console.log('\n' + '='.repeat(50));
  const allOk = results.every(r => r.status === 'ok');
  
  if (allOk) {
    console.log('✅ All tables verified successfully!');
    
    // Show seed data
    console.log('\n📊 Seed Data:');
    const { data: agents } = await supabase.from('agents').select('name, emoji, role, status');
    if (agents) {
      console.log('\nAgents:');
      agents.forEach(a => console.log(`  ${a.emoji} ${a.name} (${a.role}) - ${a.status}`));
    }
  } else {
    console.log('❌ Some tables failed verification');
    process.exit(1);
  }
}

verifyTables().catch(console.error);
