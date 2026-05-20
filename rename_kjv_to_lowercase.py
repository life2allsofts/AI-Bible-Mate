#!/usr/bin/env python3
"""
Script to rename KJV Bible JSON files from capitalized to lowercase.
This ensures consistent filename format across all Bible translations.
"""

import os
import shutil

def rename_files_to_lowercase(directory):
    """
    Rename all .json files in the given directory to lowercase.
    """
    if not os.path.exists(directory):
        print(f"❌ Directory not found: {directory}")
        return 0
    
    renamed_count = 0
    skipped_count = 0
    
    for filename in os.listdir(directory):
        if filename.endswith('.json'):
            # Get the lowercase version
            lower_filename = filename.lower()
            
            # Only rename if different
            if filename != lower_filename:
                old_path = os.path.join(directory, filename)
                new_path = os.path.join(directory, lower_filename)
                
                # Check if target already exists
                if os.path.exists(new_path):
                    print(f"⚠️  Skipping {filename} -> {lower_filename} (target already exists)")
                    skipped_count += 1
                else:
                    os.rename(old_path, new_path)
                    print(f"✅ Renamed: {filename} -> {lower_filename}")
                    renamed_count += 1
            else:
                print(f"✓ Already lowercase: {filename}")
    
    return renamed_count

def main():
    # Set the path to your KJV directory
    kjv_dir = os.path.join('public', 'bibles', 'kjv')
    
    print("=" * 60)
    print("📖 KJV Bible File Renamer")
    print("=" * 60)
    print(f"Target directory: {kjv_dir}")
    print()
    
    # Confirm with user
    print("This will rename all KJV JSON files from capitalized to lowercase.")
    print("Example: Genesis.json -> genesis.json")
    print()
    
    response = input("Do you want to proceed? (yes/no): ").strip().lower()
    
    if response == 'yes':
        count = rename_files_to_lowercase(kjv_dir)
        print()
        print("=" * 60)
        print(f"✅ Completed! Renamed {count} files.")
        print("=" * 60)
    else:
        print("❌ Operation cancelled.")

if __name__ == "__main__":
    main()