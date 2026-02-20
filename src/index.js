import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import {
  search,
  geocode,
  reverseGeocode,
  calculateRoute,
  getTrafficIncidents,
  searchPOI,
  nearbySearch
} from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('API key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  tomtom config set --api-key YOUR_API_KEY'));
    console.log('\nGet an API key at: https://developer.tomtom.com/');
    process.exit(1);
  }
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('tomtom')
  .description(chalk.bold('TomTom CLI') + ' - Maps, routing, and traffic from TomTom')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'TomTom API key')
  .option('--base-url <url>', 'API base URL')
  .action((options) => {
    if (options.apiKey) {
      setConfig('apiKey', options.apiKey);
      printSuccess('API key set');
    }
    if (options.baseUrl) {
      setConfig('baseUrl', options.baseUrl);
      printSuccess('Base URL set');
    }
    if (!options.apiKey && !options.baseUrl) {
      printError('No options provided. Use --api-key or --base-url');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const apiKey = getConfig('apiKey');
    const baseUrl = getConfig('baseUrl');
    console.log(chalk.bold('\nTomTom CLI Configuration\n'));
    console.log('API Key:  ', apiKey ? chalk.green(apiKey.substring(0, 8) + '...') : chalk.red('not set'));
    console.log('Base URL: ', chalk.cyan(baseUrl));
    console.log('');
  });

// ============================================================
// SEARCH
// ============================================================

const searchCmd = program.command('search').description('Search for places');

searchCmd
  .command('query <query>')
  .description('Search for a place or address')
  .option('--limit <n>', 'Limit results (default: 10)')
  .option('--json', 'Output as JSON')
  .action(async (query, options) => {
    requireAuth();

    try {
      const params = {};
      if (options.limit) params.limit = options.limit;

      const data = await withSpinner(`Searching for "${query}"...`, () => search(query, params));

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nSearch Results\n'));
      if (data.results && data.results.length > 0) {
        data.results.forEach((result, idx) => {
          console.log(`${idx + 1}. ${chalk.cyan(result.poi?.name || result.address?.freeformAddress)}`);
          console.log(`   ${result.address?.freeformAddress || ''}`);
          console.log(`   ${chalk.dim(`Lat: ${result.position?.lat}, Lon: ${result.position?.lon}`)}`);
        });
      } else {
        console.log(chalk.yellow('No results found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

searchCmd
  .command('geocode <address>')
  .description('Convert address to coordinates')
  .option('--json', 'Output as JSON')
  .action(async (address, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Geocoding "${address}"...`, () => geocode(address));

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nGeocoding Result\n'));
      if (data.results && data.results.length > 0) {
        const result = data.results[0];
        console.log('Address:  ', chalk.cyan(result.address?.freeformAddress));
        console.log('Latitude: ', chalk.green(result.position?.lat));
        console.log('Longitude:', chalk.green(result.position?.lon));
      } else {
        console.log(chalk.yellow('No results found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

searchCmd
  .command('reverse <lat> <lon>')
  .description('Convert coordinates to address')
  .option('--json', 'Output as JSON')
  .action(async (lat, lon, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Reverse geocoding ${lat}, ${lon}...`, () =>
        reverseGeocode(lat, lon)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nReverse Geocoding Result\n'));
      if (data.addresses && data.addresses.length > 0) {
        const addr = data.addresses[0];
        console.log('Address: ', chalk.cyan(addr.address?.freeformAddress));
        console.log('Country: ', addr.address?.country);
        console.log('City:    ', addr.address?.municipality);
      } else {
        console.log(chalk.yellow('No address found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// ROUTING
// ============================================================

program
  .command('route <from> <to>')
  .description('Calculate route between two locations (format: "lat,lon")')
  .option('--json', 'Output as JSON')
  .action(async (from, to, options) => {
    requireAuth();

    try {
      const [fromLat, fromLon] = from.split(',');
      const [toLat, toLon] = to.split(',');

      const locations = [
        { lat: parseFloat(fromLat), lon: parseFloat(fromLon) },
        { lat: parseFloat(toLat), lon: parseFloat(toLon) }
      ];

      const data = await withSpinner('Calculating route...', () => calculateRoute(locations));

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nRoute\n'));
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const summary = route.summary;
        console.log('Distance:      ', chalk.green(`${(summary.lengthInMeters / 1000).toFixed(2)} km`));
        console.log('Travel Time:   ', chalk.green(`${Math.floor(summary.travelTimeInSeconds / 60)} minutes`));
        console.log('Departure:     ', summary.departureTime);
        console.log('Arrival:       ', summary.arrivalTime);
      } else {
        console.log(chalk.yellow('No route found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// TRAFFIC
// ============================================================

program
  .command('traffic <bbox>')
  .description('Get traffic incidents in bounding box (format: "minLon,minLat,maxLon,maxLat")')
  .option('--json', 'Output as JSON')
  .action(async (bbox, options) => {
    requireAuth();

    try {
      const data = await withSpinner('Fetching traffic incidents...', () =>
        getTrafficIncidents(bbox)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nTraffic Incidents\n'));
      if (data.incidents && data.incidents.length > 0) {
        data.incidents.forEach((incident, idx) => {
          console.log(`${idx + 1}. ${chalk.yellow(incident.properties?.iconCategory)} - ${incident.properties?.description}`);
        });
      } else {
        console.log(chalk.green('No traffic incidents'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// POI
// ============================================================

const poiCmd = program.command('poi').description('Search for points of interest');

poiCmd
  .command('search <query> <lat> <lon>')
  .description('Search for POI near coordinates')
  .option('--radius <m>', 'Search radius in meters')
  .option('--json', 'Output as JSON')
  .action(async (query, lat, lon, options) => {
    requireAuth();

    try {
      const params = {};
      if (options.radius) params.radius = options.radius;

      const data = await withSpinner(`Searching for ${query}...`, () =>
        searchPOI(query, lat, lon, params)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nPOI Results\n'));
      if (data.results && data.results.length > 0) {
        data.results.forEach((result, idx) => {
          console.log(`${idx + 1}. ${chalk.cyan(result.poi?.name)}`);
          console.log(`   ${result.address?.freeformAddress}`);
          console.log(`   ${chalk.dim(`Distance: ${result.dist} m`)}`);
        });
      } else {
        console.log(chalk.yellow('No POIs found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

poiCmd
  .command('nearby <lat> <lon>')
  .description('Search for nearby POIs')
  .option('--radius <m>', 'Search radius in meters')
  .option('--json', 'Output as JSON')
  .action(async (lat, lon, options) => {
    requireAuth();

    try {
      const params = {};
      if (options.radius) params.radius = options.radius;

      const data = await withSpinner('Searching nearby...', () => nearbySearch(lat, lon, params));

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nNearby POIs\n'));
      if (data.results && data.results.length > 0) {
        data.results.forEach((result, idx) => {
          console.log(`${idx + 1}. ${chalk.cyan(result.poi?.name)}`);
          console.log(`   ${result.address?.freeformAddress}`);
        });
      } else {
        console.log(chalk.yellow('No POIs found'));
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
