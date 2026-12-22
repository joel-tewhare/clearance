import type { EvidenceItem, LookupResult } from '../../models/clearance.ts'

interface LookupRequest {
  title: string
  artist: string
}

interface Listing {
  reference: string
  party: string
}

/**
 * SIMULATED external service. Each endpoint has its own listings, so using the
 * wrong environment's connection would return a visibly different party.
 */
const listings: Record<string, Record<string, Listing | 'outage'>> = {
  'simulated://directory/company': {
    'midnight avenue|the satellites': {
      reference: 'DIR-5517',
      party: 'Harbour Lane Music',
    },
    'second weather|ota finch': {
      reference: 'DIR-6120',
      party: 'Marram Publishing',
    },
    'low tide radio|marlow quay': 'outage',
  },
  'simulated://directory/sandbox': {
    'midnight avenue|the satellites': {
      reference: 'DEV-DIR-2',
      party: 'Sandbox Harbour',
    },
    'second weather|ota finch': {
      reference: 'DEV-DIR-4',
      party: 'Sandbox Marram',
    },
    'low tide radio|marlow quay': 'outage',
  },
}

async function callDirectory(
  endpoint: string,
  { title, artist }: LookupRequest,
): Promise<unknown> {
  const directory = listings[endpoint]
  if (!directory) throw new Error('Unknown directory endpoint')
  const listing = directory[`${title}|${artist}`.trim().toLowerCase()]
  if (listing === 'outage') throw new Error('Directory unavailable')
  return { matches: listing ? [listing] : [] }
}

function isListing(value: unknown): value is Listing {
  const listing = value as Listing | null
  return (
    typeof listing?.reference === 'string' && typeof listing.party === 'string'
  )
}

/** A failure is reported as a failure. It never becomes "no match". */
export async function lookUpRepresentative(
  connection: { endpoint: string },
  request: LookupRequest,
): Promise<{ result: LookupResult; evidence: EvidenceItem[] }> {
  try {
    const response = await callDirectory(connection.endpoint, request)
    const matches = (response as { matches?: unknown })?.matches
    if (!Array.isArray(matches) || !matches.every(isListing))
      throw new Error('Unexpected directory response')
    if (matches.length === 0)
      return {
        result: {
          status: 'no_match',
          detail:
            'The directory responded and lists no representative for this composition.',
        },
        evidence: [],
      }
    const parties = matches.map((match) => match.party).join(', ')
    return {
      result: {
        status: 'match',
        detail: `The directory suggests ${parties}. This is a lead to check, not a confirmed holder.`,
      },
      evidence: matches.map((match) => ({
        ref: match.reference,
        kind: 'directory',
        title: 'Rights-holder directory listing',
        detail: `Lists ${match.party} as a possible representative for the composition. The directory does not verify its listings.`,
        party: match.party,
      })),
    }
  } catch {
    return {
      result: {
        status: 'unavailable',
        detail:
          'The directory did not respond, so we do not know whether it lists anyone.',
      },
      evidence: [],
    }
  }
}
