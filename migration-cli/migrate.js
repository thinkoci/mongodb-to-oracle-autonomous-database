const { MongoClient } = require('mongodb');
const { Command } = require('commander');
const cliProgress = require('cli-progress');
const dotenv = require('dotenv');

dotenv.config();

const program = new Command();

program
  .option('--src <uri>', 'Source MongoDB connection URI', process.env.SOURCE_MONGO_API_URL)
  .option('--tgt <uri>', 'Target MongoDB connection URI', process.env.TARGET_ORACLE_API_URL)
  .option('--source-collection <name>', 'Source collection name', 'todos_source')
  .option('--target-collection <name>', 'Target collection name', 'todos_target');

program.parse(process.argv);

const options = program.opts();

async function migrateCollection() {
  // Validate connection strings
  if (!options.src || !options.tgt) {
    console.error('Error: Source and target MongoDB URIs must be provided');
    console.error('Check your .env file or pass --src and --tgt parameters');
    process.exit(1);
  }

  console.log('Source URI:', options.src.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')); // Hide password
  console.log('Target URI:', options.tgt.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')); // Hide password
  
  const srcClient = new MongoClient(options.src);
  const tgtClient = new MongoClient(options.tgt);

  try {
    console.log('\nConnecting to source database...');
    await srcClient.connect();
    console.log('✓ Connected to source');

    console.log('Connecting to target database...');
    await tgtClient.connect();
    console.log('✓ Connected to target');

    const srcCol = srcClient.db().collection(options.sourceCollection);
    const tgtCol = tgtClient.db().collection(options.targetCollection);

    // Clear target collection before migration
    console.log(`\nClearing target collection: ${options.targetCollection}`);
    const deleteResult = await tgtCol.deleteMany({});
    console.log(`✓ Deleted ${deleteResult.deletedCount} existing documents`);

    const count = await srcCol.countDocuments();
    console.log(`\nMigrating ${count} documents from ${options.sourceCollection} to ${options.targetCollection}\n`);

    if (count === 0) {
      console.log('No documents to migrate.');
      return;
    }

    const bar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);
    bar.start(count, 0);

    const cursor = srcCol.find();
    let migrated = 0;

    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      await tgtCol.insertOne(doc);
      migrated++;
      bar.update(migrated);
    }

    bar.stop();
    console.log('\n✓ Migration completed successfully.');
    console.log(`Total documents migrated: ${migrated}`);
  } catch (error) {
    console.error('\n✗ Migration error:', error.message);
    console.error('Full error:', error);
  } finally {
    await srcClient.close();
    await tgtClient.close();
    console.log('\nConnections closed.');
  }
}

migrateCollection();
