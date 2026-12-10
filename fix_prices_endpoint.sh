#!/bin/bash
sed -i 's/const url = `${OANDA_API}\/accounts\/${OANDA_ACCOUNT}\/pricing?instruments=.*/const url = `${OANDA_API}\/accounts\/${OANDA_ACCOUNT}\/pricing?instruments=${instruments}`;/g' server.ts
